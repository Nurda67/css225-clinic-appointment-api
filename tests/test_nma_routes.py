import json
import os
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from httpx import ASGITransport, AsyncClient

from app import nma_site


class NmaRouteTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.site = Path(temporary.name) / "site"
        self.site.mkdir()
        self.write_page("index.html", "English home")
        self.write_page("ru/index.html", "Russian home")
        self.write_page("ru/news/index.html", "Russian news")
        self.write_page("ru/news/index.html@paged=2&term_id=36.html", "Filtered news page 2")
        self.write_page("ru/news/index.html@term_id=36.html", "Filtered news page 1")
        self.write_page("ko/news/index.html", "Korean news")
        self.write_page("kk-kz/news/index.html", "Kazakh news")
        self.write_page("ru/news/article/index.html", "Russian article")
        self.write_page("asset.css", "body {}")

        app = FastAPI()

        @app.get("/api")
        def api_root():
            return {"source": "api"}

        with patch.object(nma_site, "SITE_DIR", self.site):
            nma_site.mount_nma(app)
        self.app = app
        self.client = TestClient(app, follow_redirects=False)
        self.addCleanup(self.client.close)

    def write_page(self, filename, contents):
        path = self.site / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(contents, encoding="utf-8")

    def write_manifest(self, redirects, queries=None):
        path = self.site / "nma-routes.json"
        previous_stat = path.stat() if path.exists() else None
        path.write_text(json.dumps({"redirects": redirects, "queries": queries or {}}), encoding="utf-8")
        if previous_stat is not None:
            os.utime(path, ns=(previous_stat.st_atime_ns, previous_stat.st_mtime_ns + 1_000_000_000))

    async def test_legacy_urls_redirect_once_in_all_languages(self):
        aliases = {
            "/index.html": "/",
            "/index.html@p=9.html": "/",
            "/ru/index.html": "/ru/",
            "/ru/index.html@p=10.html": "/ru/news/article/",
            "/ru/index.html@referer_id=36.html": "/ru/?referer_id=36",
            "/kk-kz/index.html@value=hello%20world.html": "/kk-kz/news/",
            "/ko/index.html@p=11.html": "/ko/news/",
        }
        self.write_manifest(aliases)
        expected = [
            ("/index.html@p=9.html?from=home", "/?from=home", "English home"),
            ("/index.html?p=9&ref=", "/?ref=", "English home"),
            ("/nma/ru/index.html%40p%3D10.html", "/ru/news/article/", "Russian article"),
            ("/nma/ru/index.html?p=10&ref=old&ref=", "/ru/news/article/?ref=old&ref=", "Russian article"),
            ("/nma/ru?p=10", "/ru/news/article/", "Russian article"),
            ("/ru/index.html@referer_id=36.html?p=10", "/ru/news/article/?referer_id=36", "Russian article"),
            ("/kk-kz/index.html@value=hello%2520world.html", "/kk-kz/news/", "Kazakh news"),
            ("/ko/?p=11&ref=old&ref=", "/ko/news/?ref=old&ref=", "Korean news"),
        ]
        # Older TestClient versions decode the already-decoded path a second time.
        transport = ASGITransport(app=self.app)
        async with AsyncClient(transport=transport, base_url="http://testserver", follow_redirects=True) as client:
            for source, target, contents in expected:
                with self.subTest(source=source):
                    response = await client.get(source)
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.text, contents)
                    hops = [(hop.status_code, hop.headers["location"]) for hop in response.history]
                    self.assertEqual(hops, [(308, target)])

    def test_query_snapshots_serve_html_with_cache_validation(self):
        old_page = "/ru/news/index.html@paged=2&term_id=36.html"
        self.write_manifest(
            {old_page: "/ru/news/?term_id=36&paged=2"},
            {"/ru/news/": {
                "paged=2&term_id=36": old_page.lstrip("/"),
                "term_id=36": "ru/news/index.html@term_id=36.html",
            }},
        )
        requested = "/nma" + old_page + "?tag=&tag=a%2Bb"
        response = self.client.get(requested, follow_redirects=True)
        self.assertEqual(len(response.history), 1)
        self.assertEqual(response.history[0].headers["location"], "/ru/news/?term_id=36&paged=2&tag=&tag=a%2Bb")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.text, "Filtered news page 2")
        self.assertEqual(response.headers["cache-control"], "no-cache")
        self.assertTrue(response.headers["content-type"].startswith("text/html"))

        path = "/ru/news/?paged=2&term_id=36"
        head_alias = self.client.head(requested)
        self.assertEqual(head_alias.status_code, 308)
        self.assertEqual(head_alias.headers["location"], response.history[0].headers["location"])
        head = self.client.head(path)
        self.assertEqual(head.status_code, 200)
        self.assertEqual(head.content, b"")
        cached = self.client.get(path, headers={"If-None-Match": response.headers["etag"]})
        self.assertEqual(cached.status_code, 304)
        self.assertEqual(cached.headers["cache-control"], "no-cache")

        self.assertEqual(self.client.get("/ru/news/?term_id=36").text, "Filtered news page 1")
        explicit_index = self.client.get("/ru/news/index.html?term_id=36", follow_redirects=True)
        self.assertEqual(len(explicit_index.history), 1)
        self.assertEqual(explicit_index.url.path, "/ru/news/")
        self.assertEqual(explicit_index.text, "Filtered news page 1")
        self.assertEqual(self.client.get("/ru/news/?term_id=36&paged=8").text, "Russian news")
        self.assertEqual(self.client.get("/ru/news/?term_id=36&term_id=37").text, "Russian news")

    def test_reloading_manifest_keeps_static_and_api_fallbacks(self):
        self.assertEqual(self.client.get("/ru/").text, "Russian home")
        self.assertEqual(self.client.get("/nma/ru/?ref=old").headers["location"], "/ru/?ref=old")
        self.assertNotIn("cache-control", self.client.get("/asset.css").headers)

        self.write_manifest({"/old.html": "/ru/", "/api": "/ru/"})
        self.assertEqual(self.client.get("/api").json(), {"source": "api"})
        self.assertEqual(self.client.get("/old.html").headers["location"], "/ru/")
        self.assertEqual(self.client.post("/old.html").status_code, 405)

        self.write_manifest({"/old.html": "/ko/news/"})
        self.assertEqual(self.client.get("/old.html").headers["location"], "/ko/news/")
        (self.site / "nma-routes.json").unlink()
        self.assertEqual(self.client.get("/old.html").status_code, 404)

    def test_ignores_manifest_entries_outside_the_site(self):
        (self.site.parent / "outside.html").write_text("Outside the site", encoding="utf-8")
        self.write_manifest(
            {"/external.html": "https://example.test/", "/network.html": "/%2Fexample.test/"},
            {
                "/ru/news/": {"term_id=36": "../outside.html"},
                "//example.test/": {"term_id=36": "index.html"},
            },
        )
        self.assertEqual(self.client.get("/external.html").status_code, 404)
        self.assertEqual(self.client.get("/network.html").status_code, 404)
        self.assertEqual(self.client.get("http://testserver//example.test?term_id=36").status_code, 404)
        self.assertEqual(self.client.get("/ru/news/?term_id=36").text, "Russian news")


if __name__ == "__main__":
    unittest.main()
