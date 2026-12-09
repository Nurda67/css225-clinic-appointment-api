/**
 * global functions 
 */
if ( typeof $ == "undefined" ) var $ = jQuery.noConflict();

if ( typeof isNodeList !== 'function'  ) {
  // 호스트 객체 일부는 (NodeList 포함) instanceof 지원하지 않는 브라우저 있음

  function isNodeList(nodes) {

  var repr = Object.prototype.toString.call(nodes);

  return typeof nodes === "object" && /^\[object (HTMLCollection|NodeList|Object)\]$/.test(repr) && ( typeof nodes.length === 'number' ) && ( nodes.length === 0 || ( typeof nodes[0] === "object" && nodes[0].nodeType > 0 ) );
  
  }
}

// 도큐먼트 언어 불러오기 
function getCurrentLanguage() {
  var lang = document.documentElement.getAttribute('lang');
  return lang ? lang.toLowerCase() : null;
}

// 모바일 / PC 검사 
function isPC() {
	//if (/Mobi|Android/i.test(navigator.userAgent)) return false;
	if ( /Mobile|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ) return false;
	else return true;
}

/// 배열 섞기 
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

/// 반응형 이미지 맵 초기화 
function rwdImageMaps(img) {
  if (typeof $().rwdImageMaps === 'function')  $(img).rwdImageMaps(); 
}

/// 링크 복사 
function copyToClipboard(el) {
  // document.execCommand("copy");
  navigator.clipboard.writeText(window.location.href);
  alert('URL has been copied');
}

// URL 쿼리 값 파서 (get URL query value parser)
function getURIQuery (search_key, url) {
  // get current url
  if ( !url || typeof url === undefined ) url = document.location.href;
  
  // remove to '#(sharp)'
  if ( url.indexOf('#') !== -1 ) url = url.slice(0, url.indexOf('#'));
  var querys = (url.slice(url.indexOf("?") + 1, url.length)).split('&');

  var result; // find result value

  for ( var i in querys ) {
    var [key, value] =  querys[i].split('=');
    if ( typeof value == 'undefined' ) value = '';

    if ( key == search_key ) {
      result = value; // set result value
      break;
    }
  }

  return result ? result : '';
}

/**
 * getBytes 
 * @param {String} str
 * @returns 
 */
function getBytes ( str ) {
  let size = 0; // total bytes size

  for (let i = 0; i < str.length; i++) {

    const code = str.charCodeAt(i);

    if (code <= 0x7F) {
      // 1 bytes
      size += 1;
    }
    else if (code <= 0x7FF) {
      // 2 bytes
      size += 2;
    }
    else if (code >= 0xD800 && code <= 0xDFFF) {
      // 4 bytes
      // Surrogate pair: These take 4 bytes in UTF-8 and 2 chars in UCS-2 (High and Low surrogates)
      size += 4;
    }
    else {
      // 3 bytes
      size += 3;
    }

  }

  return size;
}

// attachEvent | addEventListener
function setEventListener (elem, name, handler, options) {
  if ( !elem ) return;
  if ( !options ) options = null;

  if ( elem instanceof NodeList ) {
    Array.prototype.slice.call(elem).forEach(function(item){ return setEventListener(item, name, handler, options); });
    return;
  }

  // window.attachEvent ? window.attachEvent("onload", handler) : window.addEventListener("load", handler, { once : true });
  elem.attachEvent
  ? elem.attachEvent(typeof name == "string" ? name : name[0], handler)
  : elem.addEventListener(typeof name == "string" ? name : name[1], handler, options);
}

// detachEvent | removeEventListener
function delEventListener (elem, name, handler) {
  if ( !elem ) return;

  if ( elem instanceof NodeList ) {
    Array.prototype.slice.call(elem).forEach(function(item){ return delEventListener(item, name, handler); });
    return;
  }

  elem.detachEvent
  ? elem.detachEvent(typeof name == "string" ? name : name[0], handler)
  : elem.removeEventListener(typeof name == "string" ? name : name[1], handler);
}

// 문자열 포맷 검사
function isFormat ( type, value ) {
  if ( ! value || typeof value == 'undefined' || value == '' || value.trim() == '' ) return false;
  else value = value.trim(); // remove space 

  var result = false;

  if ( type == "email" || type == "mail" ) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    result = regex.test(value);
  }
  else if ( type == "pw" || type == "password" ) {
    const regex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@#$%^&*?!()_+\-=\[\]{}|\\:;"'<>,./~`]{8,}$/; ///^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
    result = regex.test(value);
  }
  else if ( ['first_name', 'firstName', 'last_name', 'lastName'].indexOf( type ) !== -1 ) {

    // // compare name first or last
    // if ( type == 'first_name' || type == 'firstName' ) {
    //   // first name 
    // }
    // else {
    //   // last name 
    // }
    const patternKo = /[\u3131-\uD79D]/; // korean regular
    // const patterns = /[A-Za-z\u3131-\uD79D\u0400-\u04FF]/;
    let minLength = 1, minByte = 1;


    if ( patternKo.test(value) ) {
      // korea language included
      minLength = 1;
      minByte = 3;
    }
    else {
      // korea language not included
      // minLength = 2; 
      // minByte = 2;
      minLength = 1; 
      minByte = 1;
    }

    /** Apply regular expression to value
     */
    // value = value.replace(/[^a-zA-Z0-9\s]/g, ''); // remove special characters
    // value = value.replace(/[^A-Za-z0-9\u3131-\uD79D\u0400-\u04FF\s]/g, '');
    value = value.replace(/[^\p{L}\p{N}]+/gu, ''); //// /^(?=.*[a-z])(?=.*\d)[a-z\d]{8,}$/;;;;

    const length = value.length;
    const bytes = getBytes( value );

    if ( length >= minLength && bytes >= minByte ) result = true;
  }
  
  return result;

}

// 문자열 포맷 변환 
function toFormat ( type, value ) {
  if ( ! value || typeof value == 'undefined' || value == '' ) return '';
  var result = value;
  
  if ( type == 'tel' || type == 'mobile' ) {
    /**
     * 'tel' value formatting 
     */
    value = value.replace(/[^0-9]/g, ''); // input only number
    if ( value == '' ) return result;
    // else if ( value.charAt(0) != '7' ) value = '7' + value; /// append '7' ( national code )

    // value = '+' + value; // value.substring( 0, 11 ); /// Extract only 11 characters

    // if ( value.length == 11 ) {
    //   value = value.replace(/^(\+\d{1})(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1($2)$3-$4-$5'); 
    // }
    // else {
    //   value = value.replace(/^(\+\d{1})(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1($2)$3-$4-$5');
    // }

    // value = value.replace(/^(\+\d{1})(\d{3})(\d{3})(\d{4})$/, '$1($2)$3-$4'); /// 'tel' value formatting
    result = '+' + value; // value.substring( 0, 11 ); /// Extract only 11 characters
  }
  else if ( type == 'username' ) {
    value = value.replace(/[^a-zA-Z0-9 ]/g, '');
    result = value.replace(/\./g, "");
  }

  return result;
}

/**
 * included '_' string to camel cased
 */
function toCamelCase( str ) {
  return str.split('_').map( function( word, i ) {
    if ( i === 0 ) return word;
    return word.charAt(0).toUpperCase() + word.slice(1); 
  } ).join('');
}

/* formatting phone numbers 
 *   code: +7 
 *   phone number (inc diral code)
*/
function toFormatPhoneNumbers ( code, numbers ) {
  const escapedCode = code.replace(/\+/g, '\\+');
  const regex = new RegExp(`(${escapedCode})0(\\d+)`);
  return numbers.replace(regex, '$1$2');
}


/**
 * plugin : intl-tel-input 
 */
function setIntlTelInput ( input, options ) {

  /**
   * default options
   *   allowDropdown: false,
   *   autoPlaceholder: "off",
   *   containerClass: "test",
   *   countrySearch: false,
   *   customPlaceholder: function(selectedCountryPlaceholder, selectedCountryData) { return "e.g. " + selectedCountryPlaceholder; },
   *   dropdownContainer: document.querySelector('#custom-container'),
   *   excludeCountries: ["us"],
   *   fixDropdownWidth: false,
   *   formatAsYouType: false,
   *   formatOnDisplay: false,
   *   geoIpLookup: function(callback) {
   *     fetch("https://ipapi.co/json")
   *     .then(function(res) { return res.json(); })
   *     .then(function(data) { callback(data.country_code); })
   *     .catch(function() { callback(); });
   *   },
   *   hiddenInput: () => "phone_full",
   *   i18n: { 'de': 'Deutschland' },
   *   nationalMode: false,
   *   onlyCountries: ['us', 'gb', 'ch', 'ca', 'do'],
   *   placeholderNumberType: "MOBILE",
   *   preferredCountries: ['cn', 'jp'],
   *   showFlags: false,
   *   showSelectedDialCode: true,
   *   strictMode: true,
   *   useFullscreenPopup: true,
   *   utilsScript: home_url + "/wp-content/themes/ohctheme/assets/plugins/intlTelInput/js/utils.js",
   */
  
  if ( typeof intlTelInput == 'undefined' )  return null; // not found intl-tel-input objects
  
  const mergedOptions = Object.assign( {}, {}, options );

  return intlTelInput(input, mergedOptions) 


}






/* Cookie setter
*/
if ( typeof setCookie == 'undefined' ) {

  function setCookie(name, value, exp) {

    var expires = "";

    if ( exp ) {
      var date = new Date();
      date.setTime(date.getTime() + (exp * 24 * 60 * 60 * 1000));
      expires = "; expires=" + date.toUTCString();
    }

    document.cookie = name + "=" + (value || "") + expires + "; path=/";

  } /// end defined function

}

if ( typeof getCookie == 'undefined' ) {

  function getCookie( name ) {
    
    var nameEQ = name + "=";
    var ca = document.cookie.split(';');
    
    for (var i = 0; i < ca.length; i++) {

      var c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);

    }

    return null;

  } /// end defined function

}
/**
 * addSpinner(selector)
 * 지정된 요소 내부에 스피너 HTML을 삽입하고, 원래 내용을 data에 저장합니다.
 * @param {string} selector - 아이디(#btnVerify) 또는 클래스(.my-btn) 선택자
 */

function addSpinner(selector) {
  var $elem = $(selector);
  if ($elem.length === 0) {
    console.error("addSpinner: Element not found for selector", selector);
    return;
  }
  // 이미 원본 HTML이 저장되어 있지 않으면 저장 (한 번만 저장)
  if (!$elem.data("original-html")) {
    $elem.data("original-html", $elem.html());
  }
  // 버튼 비활성화 및 스피너로 HTML 교체
  $elem.prop("disabled", true).html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>');
}

/**
 * removeSpinner(selector)
 * 지정된 요소 내부의 스피너를 제거하고, 원래 내용을 복원합니다.
 * @param {string} selector - 아이디(#btnVerify) 또는 클래스(.my-btn) 선택자
 */
function removeSpinner(selector) {
  var $elem = $(selector);
  if ($elem.length === 0) {
    console.error("removeSpinner: Element not found for selector", selector);
    return;
  }
  // 원래 HTML이 저장되어 있다면 복원
  var originalHtml = $elem.data("original-html");
  if (originalHtml !== undefined) {
    $elem.html(originalHtml);
    $elem.removeData("original-html");
  } else {
    // 원본 데이터가 없다면 내부의 스피너만 제거
    $elem.find('.spinner-border').remove();
  }
  // 버튼 활성화
  $elem.prop("disabled", false);
}