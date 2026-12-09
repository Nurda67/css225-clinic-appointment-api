/* -----------------------------------------------------------------------------
 * 커스텀 핸들러 (Customize handler )
 * /js/common-handler.js
----------------------------------------------------------------------------- */
if ( typeof $ == "undefined" ) var $ = jQuery.noConflict();

const OHCHandler = {

  /*
   * GSAP 플러그인
  */
  gsap : {
    enabled : false,
    init : function () {

      if ( typeof gsap == 'undefined' ) return;

      /// 사용 플러그인 등록
      gsap.registerPlugin(
        ScrollTrigger, 
        ScrollToPlugin
      );

      /// GSAP duration 및 ease 초기화
      gsap.defaults({
        duration: 1,
        ease: "power1.out",
      });
      
      /// 스크롤 트리거(ScrollTrigger) 초기화
      ScrollTrigger.defaults({
        toggleActions: "restart pause resume pause",
        markers: false,
        scrub: true,
        pin: false,	
        pinSpacing: false,
      });

      this.enabled = true;
      return true;
    },
    refresh: function() {
      ScrollTrigger.refresh();
    }
  }
};

/**
 * AJAX 컴포넌트 객체
 * - csrf / csrf_header
 */
const OHCAjax = {

  // GET : function ( options, callback, errCallback ) {
  //   const defOptions = {
  //     // type: 'GET',
  //     url: null,
  //     method: 'GET',
  //     enctype: 'application/x-www-form-urlencoded',
  //     processData: false, // default: true, data to query string (when send server)
  //     contentType: false, // 'application/json; charset=utf-8',
  //     data: null, 
  //     dataType: 'json', // response data type : json | xml | html | text | script 
  //     cache : false,
  //     async: false,
  //     timeout : 300000,
  //     beforeSend : null, // function params : xhr
  //     complete: null,
  //   };

  //   $.ajax( Object.assign( {}, defOptions, options ) )
  //   .done( function( response ) { 
  //     if ( typeof callback == 'function' ) callback(response); 
  //   } ) // function params : response
  //   .fail( function( xhr, status, error ) { 
  //     if ( typeof errCallback == 'function' ) errCallback( xhr, status, error ); 
  //     console.error( 'Error:', status, error ); 
  //   } );
  // },


  asyncForm : function ( options, callback, errCallback ) {

    const defOptions = {
      // type: 'POST',
      url: null,
      method: 'POST',
      enctype: 'multipart/form-data',
      processData: false, // default: true, data to query string (when send server)
      contentType: false, // 'application/json; charset=utf-8',
      data: null, 
      dataType: 'json', // response data type : json | xml | html | text | script 
      cache : false,
      async: false,
      timeout : 300000,
      beforeSend : function(xhr) {
        console.log('[OHCAjax] Request started:', {
          url: options.url || defOptions.url,
          method: options.method || defOptions.method,
          timestamp: new Date().toISOString()
        });
        if (options.beforeSend) options.beforeSend(xhr);
      },
      complete: function(xhr, status) {
        console.log('[OHCAjax] Request completed:', {
          url: options.url || defOptions.url,
          status: status,
          responseStatus: xhr.status,
          timestamp: new Date().toISOString()
        });
        if (options.complete) options.complete(xhr, status);
      },
    };

    const startTime = Date.now();
    console.log('[OHCAjax] Starting AJAX request:', {
      url: options.url,
      method: options.method || 'POST',
      timeout: options.timeout || defOptions.timeout,
      startTime: startTime
    });

    $.ajax( Object.assign( {}, defOptions, options ) )
    .done( function( response ) { 
      const endTime = Date.now();
      console.log('[OHCAjax] Request successful:', {
        url: options.url,
        duration: endTime - startTime + 'ms',
        responseSize: JSON.stringify(response).length + ' bytes',
        timestamp: new Date().toISOString()
      });
      if ( typeof callback == 'function' ) callback(response); 
    } ) // function params : response
    .fail( function( xhr, status, error ) { 
      const endTime = Date.now();
      console.error('[OHCAjax] Request failed:', {
        url: options.url,
        status: status,
        error: error,
        responseStatus: xhr.status,
        responseText: xhr.responseText,
        duration: endTime - startTime + 'ms',
        timestamp: new Date().toISOString()
      });
      if ( typeof errCallback == 'function' ) errCallback( xhr, status, error ); 
      console.error( 'Error:', status, error ); 
    } );
  },
  
  asyncJson : function ( options, callback, errCallback ) {

    const defOptions = {
      url: null, 
      method: 'POST',
      processData: true, 
      contentType: 'application/json; charset=utf-8',
      data: null, 
      dataType: 'json',
      cache: false,
      async: false, 
      timeout : 300000,
      beforeSend : null, // function params : xhr
      complete: null,
    };  

    $.ajax( Object.assign( {}, defOptions, options ) )
    .done( function( response ) { 
      if ( typeof callback == 'function' ) callback(response); 
    } ) // function params : response
    .fail( function( xhr, status, error ) { 
      if ( typeof errCallback == 'function' ) errCallback( xhr, status, error ); 
      console.error( 'Error:', status, error ); 
    } );

  }

};
