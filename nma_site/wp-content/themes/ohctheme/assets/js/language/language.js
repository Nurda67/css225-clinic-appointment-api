/**
 * 언어 스크립트 인터페이스 (Language script interface)
 */
function AppLanguages () {
  this.get = function () { return typeof wct_languages == 'undefined' ? {} : wct_languages;  }
  this.getMessage = function( keys, def = '' ) {
    if ( typeof wct_languages == 'undefined' ) return def;
    else if ( typeof keys == 'string' ) keys = keys.split('.');

    let result = wct_languages;

    for (var i = 0; i < keys.length; i++) {
      if (result.hasOwnProperty(keys[i])) result = result[keys[i]];
      else return def;
    }

    return result;
  } 
}

const mappLanguages = new AppLanguages();