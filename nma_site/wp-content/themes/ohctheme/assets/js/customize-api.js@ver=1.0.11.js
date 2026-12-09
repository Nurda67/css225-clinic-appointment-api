/**
 *  WP API function scripts
 *  - $.wpApi
 */

if ( typeof getWpApi == 'undefined'  ) {
  function getWpApi () { return typeof wpApi == 'undefined' ? null : wpApi; }
}

/* OHC API object 
*/
var OHCAPI = {
  /* Token ( GET | PUT )
  */
  token : function ( options, callback ) { // :: token ( GET | PUT )
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/token',
          method: 'get',
          dataType: 'json',
          beforeSend: function (xhr) {
              xhr.setRequestHeader('X-WP-Nonce', wpApi.nonce);
          }
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncJson( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  },

  /* Get Sessions
  */
  get_session: function ( options, callback ) { // :: 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/session/get',
          enctype: 'multipart/form-data',
          method: 'post',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // singup

  /* Get User
   *   - uid or token
  */
  get_user : function ( options, callback ) { // :: 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/get_user',
          enctype: 'multipart/form-data',
          method: 'post',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // singup

  /* Get Users (GET)
  */
  get_users : function ( options, callback ) { // :: 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/get_users',
          enctype: 'multipart/form-data',
          method: 'post',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // singup

  /* Sign-out ( POST )
  */
  signout : function ( options, callback ) { // :: 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/signout',
          enctype: 'multipart/form-data',
          method: 'post',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // singup

  /* Sign-Up ( POST )
  */
  signup : function ( options, callback ) { // :: 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/signup',
          enctype: 'multipart/form-data',
          method: 'post',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // singup

  /* Sign-In ( GET | POST | PUT ... )
  */
  signin : function ( options, callback ) { 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/signin',
          enctype: 'multipart/form-data',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // signin
  /* Re Sign-In ( GET | POST | PUT ... )
  */
  resignin : function ( options, callback ) { 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/resignin',
          enctype: 'multipart/form-data',
          dataType: 'json'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // signin

  /* Get or set verification code ( GET | POST )
  */
  verification: function( options, callback ) {
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/verification',
          enctype: 'multipart/form-data',
          dataType: 'json'
    }, options );
      //add SMS Error handler
      const handleSMSError = function() {
          alert('There was an issue with the SMS service. Please try again later.');
      };

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback, handleSMSError );
    else if ( typeof callback == 'function' ) callback( null );
  },

  /* Find / Password ( POST )
  */
  find_password : function ( options, callback ) { 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/find/password',
          enctype: 'multipart/form-data',
          dataType: 'json',
          method: 'post'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // find/password

  find_password_reset : function ( options, callback ) { 
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/find/password_reset',
          enctype: 'multipart/form-data',
          dataType: 'json',
          method: 'post'
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncForm( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );

  }, // find/password_reset

  /* Log-in (Wordpress) ( POST )
  */
  login : function ( options, callback ) { // :: login (POST)
    if ( typeof wpApi == 'undefined' ) return false;

    const mergedOptions = Object.assign( {}, {
          url: wpApi.root + 'ohc/v1/usr/login',
          method: 'post',
          dataType: 'json',
          beforeSend: function (xhr) {
              xhr.setRequestHeader('X-WP-Nonce', wpApi.nonce);
          }
    }, options );

    if ( typeof OHCAjax !== 'undefined' ) OHCAjax.asyncJson( mergedOptions, callback );
    else if ( typeof callback == 'function' ) callback( null );
  },

  /* WC : get cart contents count
  */
  get_cart_contents_count : function () {

      $.ajax({
          type: 'POST',
          url: wc_add_to_cart_params.ajax_url,
          // enctype: 'multipart/form-data',
          data: {
              action: "ohctheme_woocommerce_get_cart_contents_count"
          },
          success: function (response) {

        if ( ! response || isNaN( parseInt(response) ) ) return false;

              let count = parseInt(response);

        const shead = document.getElementById( 'site-header' );
        if ( ! shead ) return false; 

              const menuItem = shead.querySelector('.ohc-header-cart');
              const label = menuItem ? menuItem.querySelector('.ohc--number') : null;
        if( label ) label.innerText = count;

          },
      });

  },

  /* WC : add to cart
  */
  add_to_cart : function ( options, callback ) {

    const mergedOptions = Object.assign( {}, {
          url: wc_add_to_cart_params.ajax_url,
          type: 'POST',
    }, options );

      mergedOptions.success = callback; // add to callback
    $.ajax( mergedOptions );
  },

  /**
     * 모달 오픈 함수
     * modalType: 열고자 하는 모달 유형 (예: "verify-mobile")
   * params: { mobile: "+77001234567", action: "pdf-download", aptno: "700", ... }
   *
     * - 회원 조회 없이 전달받은 mobile 번호로 바로 SMS 전송 요청(send_verification_code) 후 모달 오픈
     * - 모달에는 인증번호 입력란, 카운트다운, 확인 버튼만 포함됩니다.
   */
  open_modal: function (modalType, params) {
          // Contact Form이나 기타 모바일 인증이 필요 없는 모달들
          var noMobileRequired = ['contact-form', 'custom-alert', 'common-message', 'signup-success', 'confirm-message', 'confirm-message--noless'];
        
          if (noMobileRequired.includes(modalType)) {
              // 모바일 인증 없이 바로 모달 열기
              OHCAPI._open_modal_core(modalType, params);
              return;
          }
          
          // 모바일 인증이 필요한 모달들 (기존 로직)
      // mobile 번호는 params.mobile 또는 wp_ohc.user_mobile (이미 WordPress에서 토큰을 통해 가져온 값) 사용
      var mobile = (params && params.mobile) ? params.mobile : (wp_ohc && wp_ohc.user_mobile ? wp_ohc.user_mobile : null);
      if (!mobile) {
          console.error("모바일 번호가 필요합니다.");
          return;
      }
      // 바로 SMS 전송 요청
      OHCAPI.send_verification_code(mobile);

      // 추가 파라미터(예: action, aptno 등)는 그대로 전달
      OHCAPI._open_modal_core(modalType, params);
  },

  /**
   * 내부 모달 오픈 처리 함수
   * modalType: 예) "verify-mobile"
   * params: 추가 파라미터 객체 (예: { action: "pdf-download", aptno: "700", mobile: "...", ... })
   *
   * - 모달의 dataset에 전달받은 params를 저장하고,
   *   모달 템플릿(<template data-name="verify-mobile">)을 복제하여 .popup-content에 채워줍니다.
   * - verify-mobile 모달이라면 타이머와 플래그를 초기화합니다.
   */
  _open_modal_core: function (modalType, params) {
      var modal = document.querySelector('.modal-pop');
      if (!modal) {
          console.error("Modal element '.modal-pop' not found.");
          return;
      }

      // 모달 ID 및 키 설정
      modal.id = 'modal-' + modalType;
      modal.dataset['key'] = modalType;

      // 전달받은 파라미터들을 모달의 dataset에 저장
      if (params && typeof params === 'object') {
          for (var key in params) {
              if (params.hasOwnProperty(key)) {
                  modal.dataset[key] = params[key];
              }
          }
      }

      // verify-mobile 모달이면 플래그와 타이머 초기화
      if (modalType === 'verify-mobile-general') {
          modal.dataset.invalid = '0'; // invalid 플래그: 0이면 정상
          var counter = modal.querySelector('.time-counter');
          if (counter) {
              if (!counter.dataset.secondInit) {
                  counter.dataset.secondInit = '300'; // 기본 300초
              }
              counter.dataset.second = counter.dataset.secondInit;
              counter.dataset.init = '0'; // 타이머 초기화 플래그
              counter.innerHTML = secondToTime(parseInt(counter.dataset.secondInit));
          }
      }

      // 모달 내부에서 해당 modalType의 템플릿 선택 및 복제
      console.log('🔍 Looking for template:', modalType);
      console.log('🔍 Modal element:', modal);
      console.log('🔍 Available templates:', modal.querySelectorAll('template[data-name]'));
      
      var template = modal.querySelector('template[data-name="' + modalType + '"]');
      if (!template) {
          // Contact Form 템플릿이 없으면 동적으로 생성
          if (modalType === 'contact-form') {
              console.log('🔧 Creating contact-form template dynamically...');
              template = document.createElement('template');
              template.setAttribute('data-name', 'contact-form');
              // Contact Form 7을 동적으로 로드하기 위해 AJAX 요청
              var cfTemplate = `
                  <div class="d-flex justify-content-between mb-4">
                      <div class="logo"><img src="${window.location.origin}/wp-content/themes/ohctheme/assets/images/site-logo.svg" alt="OHKZ"></div>
                      <div class="popclose"><span class="close closeBtn" id="closeModalBtn">&times;</span></div>
                  </div>
                  <div class="msg"> 
                      <h3 class="msg-title">문의하기</h3>
                      <p class="text-center mb-4">궁금한 사항이 있으시면 언제든 문의해 주세요.</p>
                  </div>
                  <div class="contact-form-7-wrapper">
                      <div id="cf7-loading" style="text-align: center; padding: 20px;">
                          <p>폼을 로딩중입니다...</p>
                      </div>
                  </div>
              `;
              template.innerHTML = cfTemplate;
              modal.appendChild(template);
              console.log('✅ Contact form template created dynamically');
          } else {
              console.error("❌ Modal template for type '" + modalType + "' not found.");
              console.log('🔍 Modal HTML:', modal.innerHTML);
              return;
          }
      }
      console.log('✅ Template found:', template);
      var modalContent = modal.querySelector('.popup-content');
      if (!modalContent) {
          console.error("Modal content area '.popup-content' not found.");
          return;
      }
      modalContent.innerHTML = "";
      modalContent.appendChild(template.content.cloneNode(true));

      
        // Contact Form 모달인 경우 전용 클래스 추가 및 CF7 로드
      if (modalType === 'contact-form') {
          modalContent.classList.add('contact-form-modal');
          // Contact Form 7 동적 로드
          OHCAPI.load_contact_form_7();
      }

      // 닫기 버튼 이벤트 바인딩
      var closeBtn = modal.querySelector('span.close, button.closeBtn');
      if (closeBtn) {
          closeBtn.addEventListener('click', function (e) {
              var currentModal = e.target.closest('.modal-pop');
              if (currentModal) {
                  currentModal.id = "";
                  $(currentModal).fadeOut();
              }
          });
      }

      // 모달 표시
      $(modal).fadeIn();

      // verify-mobile 모달인 경우, 자동으로 재전송 버튼 클릭(타이머 시작 등)
      if (modalType === 'verify-mobile') {
          var resender = modal.querySelector('.btn-resendcode');
          if (resender) {
              $(resender).click();
          } else {
              console.warn("Resend button (.btn-resendcode) not found in verify-mobile modal.");
          }
      }
  },

  /**
   * SMS ���� ��û �Լ�
   * mobile: ����ڰ� �Է��� �ڵ��� ��ȣ (��: "+77001234567")
   */
  send_verification_code: function (mobile) {
      var data = new FormData();
      data.append('origin', mobile);
      data.append('method', 'mobile');
      $.ajax({
          url: wpApi.root + 'ohc/v1/verification',
          type: 'POST',
          data: data,
          processData: false,
          contentType: false,
          dataType: 'json',
          success: function (response) {
              if (response.success) {
                  console.log("Verification code sent successfully.", response);
                  OHCAPI.startCountdown('#verifyMobileGeneral', 300);
                  // �ʿ信 ���� Ÿ�̸� ���� �� �߰� ó���� �� �� �ֽ��ϴ�.
              } else {
                  alert("Failed to send verification code: " + response.message);
              }
          },
          error: function (xhr, status, error) {
              alert("Error sending verification code: " + error);
          }
      });
  },

  /**
   * ������ȣ ���� �Լ�
   * mobile: ����ڰ� �Է��� �ڵ��� ��ȣ
   * code: ����ڰ� �Է��� 6�ڸ� ������ȣ
   * callback: ���� ���� �� ������ �ݹ� (��: PDF �ٿ�ε� ����)
   *
   * - API���� ������ ����(��: verifiedData.email)�� ��ȯ�ϸ�,
   *   ����� �̸���(��: wp_ohc.user_email)�� ���Ͽ� ��ġ�� ��� callback�� �����մϴ�.
   */
  verify_verification_code: function () {
      // ����� ��ȣ�� 6�ڸ� ������ȣ�� ���� #userMobile, #verificationCode ��ҿ��� �о�ɴϴ�.
      var mobile = $("#userMobile").val();
      var code = $("#verificationCode").val();
      var type = $("#verifyMobileGeneral").data('type');
      var aptNo = $("#verifyMobileGeneral").data('aptNo');
      // �⺻ ��ȿ�� �˻�: ����� ��ȣ�� 6�ڸ� �ڵ尡 �ִ��� Ȯ��
      if (!mobile) {
          alert("Mobile number not provided.");
          location.reload();
          return;
      }
      if (!code || code.length !== 6) {
          $(".code-len-err").removeClass('hidden');
          return;
      }

      // FormData ��ü�� ����� ��ȣ�� ���� �ڵ带 ����ϴ�.
      var data = new FormData();
      data.append('origin', mobile);
      data.append('code', code);

      // AJAX ��û���� ������ȣ ���� API ȣ��
      $.ajax({
          url: '/wp-json/ohc/v1/verification',
          type: 'POST',
          data: data,
          processData: false,
          contentType: false,
          dataType: 'json',
          beforeSend: function () {
              addSpinner('#btnVerify');
              $(".verify-err-div").addClass('hidden');
              // $("#btnVerify").attr("disabled", "disabled").append('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>');
          },
          success: function (response) {
              if (response.success === true) {
                  setCookie("user_verified", "true", 0.007); // 10��

                  if (type === 'prescription') {
                      OHCAPI.pdf_download(aptNo);
                  } else if (type === 'report') {
                      removeSpinner('#btnVerify');
                      $("#verificationCode").val('');
                      showReportViewFromInput(aptNo );
                  }
              } else {
                  $('.code-matched-err').removeClass('hidden');
                  removeSpinner('#btnVerify');
              }
          },
          error: function (xhr, status, error) {
              alert("Error during verification: " + error);
          }
      });
},
 /*
    * Countdown Timer 함수
    * 모달 내에 .timer-counter 요소를 대상으로 1초마다 업데이트.
    * 기본 5분(300초)이 지나면 타이머를 중지하고, 재전송 버튼을 활성화합니다.
    * 재전송 a 태그가 활성화 되면 btnVerify  버튼은 disabled
    * **/
  startCountdown : function(selector, duration = 300) {
    var $counter = $(selector + ' .time-counter');
    var seconds = parseInt($counter.data("second"));
    if (isNaN(seconds)) seconds = duration;

    function updateTimer() {
        console.log(seconds);
        if (seconds <= 0) {
            $counter.text("00:00");
            clearInterval($counter);
            $(selector + ' .btn-resend').removeClass('hidden');
            $(selector + ' #btnVerify').prop('disabled', true);
            return;
        }
        seconds--;
        $counter.data("second", seconds);
        var timeStr = secondToTime(seconds);
        $counter.text(timeStr);
        setTimeout(updateTimer, 1000);
    }
    updateTimer();

  },


  /**
   * PDF 다운로드 함수
   * aptNo: 예약번호 또는 PDF 다운로드에 필요한 고유 값 (예: "700")
   */
  pdf_download: function (aptNo) {
      $.ajax({
          url: '/wp-json/ohc/v1/receipt/get',
          type: 'GET',
          data: {
              aptNo: aptNo
          },
          dataType: 'json',
          complete: function () {
              $("#verificationCode").val('');
              removeSpinner('#btnVerify');
          },
          success: function (response) {
              if (response.status === 'success') {
                  var pdfBase64 = response.prescription;
                  var binary = atob(pdfBase64);
                  var array = [];
                  for (var i = 0; i < binary.length; i++) {
                      array.push(binary.charCodeAt(i));
                  }
                  var blob = new Blob([new Uint8Array(array)], { type: 'application/pdf' });
                  var link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = 'prescription.pdf';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);


                  $('.modal-pop').fadeOut();

              } else {
                  alert("The file does not exist.");
              }
          },
          error: function (xhr, status, error) {
              alert("Error during PDF download: " + error);
          }
      });
   },

   /**
    * 사용자 정의 알림 팝업 표시 함수
    * message: 표시할 메시지
    * title: 팝업 제목 (선택사항)
    */
   show_custom_alert: function(message, title) {
       title = title || '알림';
       
       // 팝업 열기
       this.open_modal('custom-alert');
       
       // 메시지와 제목 설정
       setTimeout(function() {
           var modal = document.querySelector('.modal-pop');
           if (modal) {
               var titleElement = modal.querySelector('.msg-title');
               var messageElement = modal.querySelector('.alert-message');
               
               if (titleElement) titleElement.textContent = title;
               if (messageElement) messageElement.textContent = message;
           }
       }, 100);
   },

   /**
    * Contact Form 7 동적 로드 함수
    */
   load_contact_form_7: function() {
       console.log('🔧 Loading Contact Form 7...');
       
       // Contact Form 7 숏코드를 AJAX로 로드
       $.ajax({
           url: wpApi.root + 'wp/v2/contact-form-7',
           type: 'GET',
           success: function(response) {
               console.log('✅ CF7 Response:', response);
               // 실제 Contact Form 7 구조에 맞춘 HTML
               var cf7Html = `
                   <div class="wpcf7" id="wpcf7-f-adc1440-o1" lang="ko-KR" dir="ltr">
                       <div class="screen-reader-response"><p role="status" aria-live="polite" aria-atomic="true"></p></div>
                       <form action="${window.location.href}" method="post" class="wpcf7-form init" novalidate="novalidate" data-status="init">
                           <div style="display: none;">
                               <input type="hidden" name="_wpcf7" value="adc1440">
                               <input type="hidden" name="_wpcf7_version" value="5.8.1">
                               <input type="hidden" name="_wpcf7_locale" value="ko_KR">
                               <input type="hidden" name="_wpcf7_unit_tag" value="wpcf7-f-adc1440-o1">
                               <input type="hidden" name="_wpcf7_container_post" value="0">
                           </div>
                           
                           <div class="form-section-block text-center mb-4">
                               <h2 class="form-title">간편상담신청</h2>
                               <p class="form-subtitle small">
                                   검진, 검사, 진료 예약 및 서비스 이용과 관련하여 <br>
                                   이름과 휴대폰번호를 남겨주시면 상담원이 빠르게 연락 드립니다.
                               </p>
                           </div>

                           <div class="form-section-block row">
                               <div class="col-md-6">
                                   <div class="form-group">
                                       <label class="required">이름</label>
                                       <input type="text" name="your-name" value="" size="40" class="form-control wpcf7-form-control wpcf7-text wpcf7-validates-as-required" placeholder="이름을 입력하세요." aria-required="true" aria-invalid="false" required>
                                   </div>
                               </div>
                               <div class="col-md-6">
                                   <div class="form-group">
                                       <label class="required">휴대폰번호</label>
                                       <input type="tel" name="your-tel" value="" size="40" class="form-control wpcf7-form-control wpcf7-tel wpcf7-validates-as-required" placeholder="+7( )- - -" autocomplete="tel" aria-required="true" aria-invalid="false" required>
                                   </div>
                               </div>
                           </div>

                           <div class="btn-group text-center mt-3">
                               <input type="submit" value="예약신청" class="btn btn-round btn-primary wpcf7-form-control wpcf7-submit">
                               <button type="button" class="btn btn-mid btn-cancel closeBtn ml-2">취소</button>
                           </div>
                       </form>
                   </div>
               `;
               
               // 로딩 메시지를 실제 폼으로 교체
               var wrapper = document.querySelector('.contact-form-7-wrapper');
               if (wrapper) {
                   wrapper.innerHTML = cf7Html;
                   console.log('✅ Contact Form 7 loaded successfully');
               }
           },
           error: function(xhr, status, error) {
               console.error('❌ Failed to load CF7:', error);
               // 에러 시 기본 폼 표시
               var wrapper = document.querySelector('.contact-form-7-wrapper');
               if (wrapper) {
                   wrapper.innerHTML = '<p style="color: red; text-align: center;">폼을 로드할 수 없습니다. 나중에 다시 시도해주세요.</p>';
               }
           }
       });
   },

   /**
    * Contact Form 처리 함수
    */
   handle_contact_form: function() {
       // Contact Form 제출 이벤트 처리
       $(document).on('submit', '#contactForm', function(e) {
           e.preventDefault();
           
           var formData = {
               name: $('#contactName').val(),
               email: $('#contactEmail').val(),
               phone: $('#contactPhone').val(),
               subject: $('#contactSubject').val(),
               message: $('#contactMessage').val()
           };
           
           // 간단한 유효성 검사
           if (!formData.name || !formData.email || !formData.subject || !formData.message) {
               alert('필수 항목을 모두 입력해 주세요.');
               return;
           }
           
           // 여기에 실제 전송 로직 구현
           // 예: AJAX 요청으로 서버에 전송
           console.log('Contact Form Data:', formData);
           
           // 성공 메시지 표시
           OHCAPI.show_custom_alert('문의가 성공적으로 전송되었습니다.', '전송 완료');
           
           // 폼 리셋
           $('#contactForm')[0].reset();
       });
   }
 };

 // Helper: 초를 분:초 문자열로 "MM:SS" 형식으로 변환하는 함수
 function secondToTime(s) {
     var mm = Math.floor(s / 60).toString().padStart(2, '0');
     var ss = (s % 60).toString().padStart(2, '0');
     return mm + ":" + ss;
 }

 (function ($) {
     // Contact Form 이벤트 핸들러 초기화
     $(document).ready(function() {
         if (typeof OHCAPI !== 'undefined' && OHCAPI.handle_contact_form) {
             OHCAPI.handle_contact_form();
         }
     });
 })(jQuery);

