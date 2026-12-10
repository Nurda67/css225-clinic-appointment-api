import json
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import parse_qsl, quote, unquote, urlencode

import anyio
from fastapi import FastAPI
from fastapi.responses import RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from starlette.types import Scope


SITE_DIR = Path(__file__).resolve().parent.parent / "nma_site"
POST_ID_ROUTES = {"/", "/ru/", "/kk-kz/", "/ko/"}


@dataclass(frozen=True)
class QueryPages:
    files: dict[str, str]
    parameter_names: set[str]

    def match(self, query: str) -> str | None:
        pairs = sorted(parse_qsl(query, keep_blank_values=True))
        exact_file = self.files.get(urlencode(pairs))
        if exact_file is not None:
            return exact_file

        # Ignore only parameters unrelated to all snapshots for this page.
        page_parameters = [(name, value) for name, value in pairs if name in self.parameter_names]
        return self.files.get(urlencode(page_parameters))


@dataclass(frozen=True)
class NmaRoutes:
    redirects: dict[str, str]
    queries: dict[str, QueryPages]


EMPTY_ROUTES = NmaRoutes({}, {})


def local_redirect_target(value: str) -> bool:
    path = unquote(value.partition("?")[0])
    return (
        value.startswith("/")
        and not path.startswith("//")
        and "\\" not in path
        and "#" not in value
        and not {".", ".."}.intersection(path.split("/"))
        and all(ord(character) >= 32 and ord(character) != 127 for character in value + path)
    )


def relative_html_file(value: str) -> bool:
    return (
        value.lower().endswith(".html")
        and not {"", ".", ".."}.intersection(value.split("/"))
        and not any(character in value for character in ("\\", ":", "\0"))
    )


@lru_cache(maxsize=2)
def read_routes(path: Path, _modified_ns: int, _size: int) -> NmaRoutes:
    try:
        manifest = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return EMPTY_ROUTES
    if not isinstance(manifest, dict):
        return EMPTY_ROUTES

    redirects = {}
    redirect_entries = manifest.get("redirects")
    if isinstance(redirect_entries, dict):
        redirects = {
            source: target
            for source, target in redirect_entries.items()
            if isinstance(target, str) and local_redirect_target(target)
        }

    queries = {}
    query_entries = manifest.get("queries")
    if isinstance(query_entries, dict):
        for route, variants in query_entries.items():
            if not isinstance(variants, dict) or not local_redirect_target(quote(route, safe="/@")):
                continue
            files = {
                query: filename
                for query, filename in variants.items()
                if isinstance(filename, str) and relative_html_file(filename)
            }
            parameter_names = {
                name for query in files for name, _ in parse_qsl(query, keep_blank_values=True)
            }
            queries[route] = QueryPages(files, parameter_names)

    return NmaRoutes(redirects, queries)


def load_routes(path: Path) -> NmaRoutes:
    try:
        details = path.stat()
    except OSError:
        return EMPTY_ROUTES
    return read_routes(path, details.st_mtime_ns, details.st_size)


def redirect_with_query(target: str, query: str) -> RedirectResponse:
    if query:
        separator = "&" if "?" in target else "?"
        target += separator + query
    return RedirectResponse(target, status_code=308)


def old_post_redirect(redirects: dict[str, str], route: str, query: str) -> RedirectResponse | None:
    directory = route.removesuffix("/index.html").rstrip("/") + "/"
    if not query or directory not in POST_ID_ROUTES:
        return None

    pairs = parse_qsl(query, keep_blank_values=True)
    post_ids = [value for name, value in pairs if name == "p"]
    if len(post_ids) != 1 or not (post_ids[0].isascii() and post_ids[0].isdecimal()):
        return None

    target = redirects.get(f"{directory}index.html@p={post_ids[0]}.html")
    if target is None:
        return None

    remaining_query = urlencode([(name, value) for name, value in pairs if name != "p"])
    return redirect_with_query(target, remaining_query)


class NmaPages(StaticFiles):
    def __init__(self, directory: Path) -> None:
        super().__init__(directory=directory, html=True)
        self.routes_path = directory / "nma-routes.json"

    async def get_response(self, path: str, scope: Scope) -> Response:
        if scope["method"] in ("GET", "HEAD"):
            route = scope["path"]
            previous_prefix = route == "/nma" or route.startswith("/nma/")
            if previous_prefix:
                route = "/" + route[4:].replace("\\", "/").lstrip("/")
                if route + "/" in POST_ID_ROUTES:
                    route += "/"

            routes = await anyio.to_thread.run_sync(load_routes, self.routes_path)
            query = scope["query_string"].decode("latin-1")
            post_redirect = old_post_redirect(routes.redirects, route, query)
            if post_redirect is not None:
                return post_redirect

            target = routes.redirects.get(route)
            if target is not None:
                target_route, _, archived_query = target.partition("?")
                if query and target_route in POST_ID_ROUTES:
                    merged_query = "&".join(filter(None, (archived_query, query)))
                    post_redirect = old_post_redirect(routes.redirects, target_route, merged_query)
                    if post_redirect is not None:
                        return post_redirect
                return redirect_with_query(target, query)

            if query:
                query_route = route
                if query_route not in routes.queries:
                    query_route = route.removesuffix("/index.html").rstrip("/") + "/"
                variants = routes.queries.get(query_route)
                filename = variants.match(query) if variants is not None else None
                if filename is not None:
                    if previous_prefix or query_route != route:
                        return redirect_with_query(quote(query_route, safe="/@"), query)
                    path = filename

            if previous_prefix:
                return redirect_with_query(quote(route, safe="/@"), query)

        response = await super().get_response(path, scope)
        if response.headers.get("content-type", "").startswith("text/html"):
            response.headers["Cache-Control"] = "no-cache"
        return response

    def file_response(
        self, full_path: str, stat_result: os.stat_result, scope: Scope, status_code: int = 200
    ) -> Response:
        response = super().file_response(full_path, stat_result, scope, status_code)
        if response.status_code == 304 and Path(full_path).suffix.lower() == ".html":
            response.headers["Cache-Control"] = "no-cache"
        return response


def mount_nma(application: FastAPI) -> None:
    if not (SITE_DIR / "index.html").is_file():
        return

    # API routes and Swagger take precedence over the downloaded pages.
    application.mount("/", NmaPages(SITE_DIR), name="nma")
