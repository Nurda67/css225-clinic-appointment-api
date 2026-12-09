/**
 * 메인 프론트 스크립트
 */
(function ($) {

    /* 전역 함수 : GSAP 를 사용하여 선언한 from 또는 to 프로세스 중단
  */
    function gsap_from_to_kills(procs) {
        if (typeof gsap == 'undefined' || !procs || !procs.length) return [];

        try {

            for (let proc of procs) {
                if (typeof procs.kill !== 'function') continue;
                else procs.kill();
            }

        } catch (err) {
            console.error(err);
        }

        return [];
    }

    /**
     * 메인 어플리케이션 함수형 객체
     */
    var App = function () {
        this.__scroll_y = 0;

        this.handler;
        this.header;
        this.footer;
        this.contents;
        this.dateRangePicker; // 일자 범위 픽커 (dateragepicker)

        this.setReadmoreText;

        this.modal; // 모달 팝업 (modal popup)
    };

    /* App:header 헤더 설정
  */
    App.prototype.header = {};
    App.prototype.header.init = function () {

        /// 헤더 (header)
        var header = document.querySelector('#site-header');
        if (!header) return;

        // 검색 박스 기능
        var search = header.querySelector('.ohc-search');
        if (search) {
            $(search).children('.ohc-search-opener').off('click').on('click', function (e) {
                e.preventDefault();

                var expanded = this.getAttribute('aria-expanded');
                expanded = !expanded || expanded == "false" ? true : false; // 토글

                this.setAttribute('aria-expanded', String(expanded));

                return;
            });
        } // /검색 박스 기능

        OHCAPI.get_cart_contents_count(); // get cart contents count
        this.resize();
    }

    App.prototype.header.resize = function (e) {
        const wpadminbar = document.getElementById('wpadminbar');
        const head = document.querySelector('header.wp-block-template-part');

        var body_pd = 0;
        // body_pd = wpadminbar ? wpadminbar.clientHeight : 0;
        body_pd += head ? head.clientHeight : 0;

        // document.body.style.paddingTop = String(body_pd) + 'px';

        /// 글로벌 네비게이션
        var gnav_top = body_pd;
        gnav_top += wpadminbar ? wpadminbar.clientHeight : 0;
        const gnav = document.getElementById('gnbb');
        const gnavContent = gnav ? gnav.querySelector('.full-open') : null;

        // if ( gnavContent )
        //   gnavContent.style.paddingTop = String(gnav_top) + 'px';

    };

    /// /App:language 헤더 설정

    /* App:footer 풋터 설정
  */
    App.prototype.footer = {};
    App.prototype.footer.init = function () {
        /// 풋터 (footer)
        var foot = document.getElementById('footer');
        if (!foot) return;

    };
    /// /App:footer 풋터 설정

    /* 일자 범위 픽커 (dateragepicker)
  */
    App.prototype.dateRangePicker = {};
    App.prototype.dateRangePicker.init = function (input) {
        if (typeof input == 'undefined' || !input) input = null;

        var options = null;

        if (!input) input = document.querySelectorAll('input.input-dtr');

        if (isNodeList(input)) {
            for (let _input of input) {
                this.init(_input);
            }
            return;
        }

        if ($(input).hasClass('format-datetime')) {
            /// 옵션: 시간 + 일자
            options = {
                timePicker: true, // 시간 선택기 활성화
                timePicker24Hour: true, // 24시간 형식 사용
                showDropdowns: true, // 선택 날짜를 드롭다운으로 선택할 수 있도록 허용합니다.
                autoApply: true, // 날짜 선택 후 자동으로 적용되도록 설정합니다.
                locale: {
                    format: 'DD/MM/YYYY hh:mm A', // 선택한 날짜의 표시 형식을 지정합니다.
                }
            }
        } else if ($(input).hasClass('format-date')) {
            /// 옵션: 일자
            options = {
                timePicker: false, // 시간 선택기 활성화
                timePicker24Hour: false, // 24시간 형식 사용
                // singleDatePicker: true,
                showDropdowns: true, // 선택 날짜를 드롭다운으로 선택할 수 있도록 허용합니다.
                autoApply: true, // 날짜 선택 후 자동으로 적용되도록 설정합니다.
                locale: {
                    format: 'DD/MM/YYYY', // 선택한 날짜의 표시 형식을 지정합니다.
                }
            }
        }

        /// 단일 Picker
        if ($(input).hasClass('single-picker')) {
            options.singleDatePicker = true;
        }

        /// 지난 일자 및 시간 선택 못함
        if ($(input).hasClass('mindate-moment')) {
            options.minDate = moment();
        }
        /// 지난 일자 및 시간 선택 못함
        if ($(input).hasClass('maxdate-moment')) {
            options.maxDate = moment();
        }

        if (!options) return false;

        /// daterangepicker 언어팩
        // var lang = getCurrentLanguage();
        // if ( lang == "ko-kr" ) {
        //   options.locale.fromLabel = "시작일";
        //   options.locale.toLabel = "종료일";
        //   options.locale.applyLabel = "적용";
        //   options.locale.cancelLabel = "취소";
        //   options.locale.daysOfWeek = [ '일', '월', '화', '수', '목', '금', '토' ];
        //   options.locale.monthNames = [ '1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월' ];
        // }
        // else if ( lang == "kk-kz" ) {
        //   options.locale.fromLabel = "Басталу күні";
        //   options.locale.toLabel = "Аяқталу күні";
        //   options.locale.applyLabel = "Қолдану";
        //   options.locale.cancelLabel = "Болдырмау";
        //   options.locale.daysOfWeek = [ 'Же', 'Дү', 'Се', 'Сә', 'Бе', 'Жұ', 'Се' ];
        //   options.locale.monthNames = [ 'Жанварь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь' ];
        // }
        // else if ( lang == "ru-ru" ) {
        //   options.locale.fromLabel = "Дата начала";
        //   options.locale.toLabel = "Конец";
        //   options.locale.applyLabel = "Применить";
        //   options.locale.cancelLabel = "Отменить";
        //   options.locale.daysOfWeek = [ 'Во', 'По', 'Вт', 'Ср', 'Че', 'Пя', 'Су' ];
        //   options.locale.monthNames = [ 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь' ];
        // }

        const optionLocale = mapp.dateRangePicker.initOption("locale");
        if (optionLocale) {

            if (!options.hasOwnProperty('locale')) options.locale = {}; // init 'locale'

            // merge 'locale' options
            let mergeOption = Object.assign({}, options.locale, optionLocale);
            options.locale = mergeOption; // set locale
        }

        let val = '';
        if (input.value != '') val = input.value;

        $(input)
            .daterangepicker(options)
            .val(val);
        // datepicker('setDate', null);

        return;

    };
    App.prototype.dateRangePicker.initOption = function (option_name) {

        let opiton = null;

        if (option_name == 'locale') {

            /**
             * locale language
             * + options.locale.*
             */
            opiton = {};
            let lang = getCurrentLanguage();

            if (lang == "ko-kr") {
                opiton.fromLabel = "시작일";
                opiton.toLabel = "종료일";
                opiton.applyLabel = "적용";
                opiton.cancelLabel = "취소";
                opiton.daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
                opiton.monthNames = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
            } else if (lang == "kk-kz") {
                opiton.fromLabel = "Басталу күні";
                opiton.toLabel = "Аяқталу күні";
                opiton.applyLabel = "Жазылу";
                opiton.cancelLabel = "Өшіру";
                opiton.daysOfWeek = ['Же', 'Дү', 'Се', 'Сә', 'Бе', 'Жұ', 'Се'];
                opiton.monthNames = ['Жанварь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
            } else if (lang == "ru-ru") {
                opiton.fromLabel = "Дата начала";
                opiton.toLabel = "Конец";
                opiton.applyLabel = "Применить";
                opiton.cancelLabel = "Отменить";
                opiton.daysOfWeek = ['Во', 'По', 'Вт', 'Ср', 'Че', 'Пя', 'Су'];
                opiton.monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
            } else opiton = null; // empty

        }


        return opiton;

    };

    /* "readmore" 텍스트
   * - .text-readmore
  */
    App.prototype.setReadmoreText = function () {
        var texts = document.querySelectorAll('.text-readmore');
        if (!texts.length) return;

        texts.forEach(function (el) {

            const classReady = 'text-readmore-ready';

            const wrap = el.parentNode;
            const elNext = el.nextSibling;

            if ($(el).hasClass(classReady)) {
                // Prevent duplicate init
                return;
            }

            // readmore 해제
            el.removeAttribute('aria-expanded'); // aria-expanded 속성 지우기
            el.style.height = 'auto';

            // readmore 초기화
            const collapsedHeight = el.dataset['collapsedHeight'] && !isNaN(parseInt(el.dataset['collapsedHeight'])) ? parseInt(el.dataset['collapsedHeight']) : 200;

            if (el.clientHeight <= collapsedHeight) return;
            else el.dataset['collapsedHeight'] = String(collapsedHeight);

            el.setAttribute('aria-expanded', '-1');
            el.style.height = String(collapsedHeight) + 'px';

            // readmore 토글 버튼
            if (
                !elNext.tagName
                && !$(elNext).hasClass('text-readmore-prompt')
            ) {

                // 텍스트
                const toggelrLabels = [];
                var lang = getCurrentLanguage();
                if (lang == "ko-kr") { // 언어: 한국어
                    toggelrLabels.push('더 보기', '닫기');
                } else if (lang == "ru-ru") { // 언어: 러시아
                    toggelrLabels.push('Читать далее', 'Закрывать');
                } else { // 언어: 영어
                    toggelrLabels.push('Read More', 'Close');
                }

                var prompt = document.createElement('p');
                prompt.classList = 'text-readmore-prompt';
                prompt.innerHTML = '<a href="#" class="text-readmore-toggler" ><span>' + toggelrLabels[0] + '</span><i class="ohc-ic ic-chevron-down"></i></a>';

                wrap.insertBefore(prompt, elNext); /// 'read more' 버튼

                // readmore 토글 버튼 바인드
                $(prompt).on('click', 'a.text-readmore-toggler', function (e) {
                    e.preventDefault();

                    const prompt = this.parentNode;
                    const t = prompt.previousElementSibling;

                    if (!$(t).hasClass('text-readmore')) return;

                    var h = 0;
                    var expanded = t.getAttribute('aria-expanded');

                    if (!expanded || expanded == '-1') {
                        expanded = true; // 펼치기

                        for (const child of t.children) {
                            if (!child || !child.clientHeight) continue;
                            h += child.clientHeight;
                        }

                    } else {
                        expanded = false; // 접기
                        h = parseInt(t.dataset['collapsedHeight'])
                    }

                    t.style.height = String(h) + 'px';
                    t.setAttribute('aria-expanded', expanded ? '1' : '-1');

                    // 텍스트 변경
                    var elText = this.querySelector('span');

                    if (elText) {
                        if (expanded == true)
                            elText.innerText = toggelrLabels[1];
                        else elText.innerText = toggelrLabels[0];
                    }


                });
            }

            // text-readmore ready
            if (!$(el).hasClass(classReady)) $(el).addClass(classReady);

        });

        // texts.forEach( function(txt) {

        //   $(txt).readmore('destroy'); // 해제
        //   txt.dataset['maxHeight'] = String(txt.clientHeight);

        //   $(txt).readmore({
        //     speed: 300,
        //     collapsedHeight: 300,
        //     moreLink: '<a href="#" class="text-readmore-toggler" title="more">Read More</a>',
        //     lessLink: '<a href="#" class="text-readmore-toggler" title="less">Read less</a>',
        //   });

        // } );
    };


    /* modal popup
   */
    App.prototype.modal = {}
    App.prototype.modal.init = function () {
        const modal = document.querySelector('.modal-pop');
        if (!modal) return;

        $(modal)
            .on('focus', 'input[name="digit"]', function (e) {
                e.target.value = ''; /// 포커스 시 입력 박스 초기화
            })
            .on('click', 'span.close, button.closeBtn', function (e) {
                /**
                 * 모달 닫기 ( modal close )
                 */
                const modal = e.target.closest('.modal-pop');
                if (!modal) return;
                else modal.id = "";

                // ***
                if (e.target.classList.contains('btn-confirm') !== false) {
                    /// 리다이렉션 URL
                    const redirectUrl = modal.dataset['redirectUrl'] ? modal.dataset['redirectUrl'] : null;
                    if (redirectUrl && redirectUrl !== '')
                        return document.location.href = redirectUrl;
                }

                if (typeof mapp != 'undefined') mapp.modal.close();
                else $(modal).fadeIn();

            })
            .on('click', '.btn-signin', function (e) { // a.btn : 로그인 (signin)

                e.preventDefault();

                const modal = e.target.closest('.modal-pop');
                if (!modal) return;

                if (modal.dataset['key'] == 'signup-success') {
                    /**
                     * 회원가입 성공 모달 -> 이메일 / 비밀번호 로그인 방식
                     */
                    try {

                        const form = document.querySelector('form.form-signup');
                        if (!form) throw new Error('not found form.');

                        const submitData = new FormData();

                        const email = form.querySelector('input[name="email"]');
                        const password = form.querySelector('input[name="password"]');

                        if (email && password) {
                            submitData.append('email', email.value);
                            submitData.append('password', password.value);
                        } else throw new Error('invalid value.');

                        /// defined ajax options
                        const ajaxOptions = {method: 'POST', data: submitData};
                        const ajaxCallback = async function (response) {

                            let data = null;

                            try {

                                data = typeof response == 'string' ? JSON.parse(response) : response;

                                if (!data.hasOwnProperty('success'))
                                    throw new Error('invalid data format error.');

                                if (data['success']) {
                                    /// login success.
                                    if (typeof wp_ohc != 'undefined')
                                        document.location.href = wp_ohc.home_url; // redirect Home
                                } else throw new Error(data['message']);

                            } catch (err) {
                                /// console.error('Error:', err);
                                console.error(err, response);
                                document.location.href = "/sign-in"; // move to /sign-in-email
                            }
                        };

                        const updated = getURIQuery('updated');
                        if (updated) OHCAPI.resignin(ajaxOptions, ajaxCallback); // 토큰을 이용한 재로그인
                        else OHCAPI.signin(ajaxOptions, ajaxCallback); // 일반 로그인


                    } catch (err) {
                        console.error(err);
                        // document.location.href = "/sign-in"; // move to /sign-in-email
                    }
                }

            })
            .on('click', '.btn-confirm', function (e) {  // a.btn : 승인 (confirm)

                e.preventDefault();

                const modal = e.target.closest('.modal-pop');
                if (!modal) return;

                // add redirect url for checkup 20241101
                /// 리다이렉션 URL
                let redirectUrl = modal.dataset['redirectUrl'] ? modal.dataset['redirectUrl'] : null;

                // URL에서 redirect 파라미터 가져오기
                function getQueryParam(param) {
                    const urlSearchParams = new URLSearchParams(window.location.search);
                    return urlSearchParams.get(param);
                }

                const urlRedirect = getQueryParam('redirect');
                console.log('urlRedirect', urlRedirect);
                if (redirectUrl) {
                    document.location.href = redirectUrl;
                    return;
                }

                /// 모달 키 값
                const modalKey = modal.dataset['key']; // modal key
                if (modalKey == 'verify-mobile') {
                    /**
                     * 모바일 인증 키 유효성 체크
                     */
                    const onLogin = function (origin, code, redirectUrl = null) {

                        const submitData = new FormData();
                        submitData.append('code', code);
                        submitData.append('origin', origin)

                        /// defined ajax options
                        const ajaxOptions = {
                            method: 'POST',
                            data: submitData
                        };

                        /// defined ajax functions
                        const ajaxCallback = async function (response) {
                            let data = null;
                            // ***
                            try {

                                data = typeof response == 'string' ? JSON.parse(response) : response;

                                if (!data.hasOwnProperty('success'))
                                    throw new Error('invalid data format error.');

                                if (data['success']) {
                                    /// login success.
                                    if (typeof wp_ohc != 'undefined')
                                        // add redirect url for checkup 20241101
                                        if (redirectUrl != null) {
                                            document.location.href = redirectUrl; // redirect specific url
                                        } else
                                            document.location.href = wp_ohc.home_url; // redirect Home
                                } else throw new Error(data['message']);

                            } catch (err) {
                                /// console.error('Error:', err);
                                console.error(err, response);
                                // document.location.href = "/sign-in-email"; // move to /sign-in-email
                                document.location.href = "/sign-up"; // move to /sign-up
                            }
                        };

                        OHCAPI.signin(ajaxOptions, ajaxCallback);
                    }

                    const inputs = modal.querySelectorAll('.verify-block input[name="digit"]');
                    let digits = '';

                    for (const input of inputs) {
                        if (input.value.trim() == '') return input.focus();
                        else digits += input.value;
                    }

                    /// create form data
                    const submitData = new FormData();
                    submitData.append('origin', modal.dataset['origin']);
                    submitData.append('code', digits);

                    /// defined ajax options
                    const ajaxOptions = {
                        method: 'POST',
                        data: submitData
                    };

                    /// defined ajax callback functions
                    const ajaxCallback = async function (response) {

                        let responseData = null;

                        /* 폼 input 값 유효성 체크 토글
           */
                        let is_error = false;
                        let form = null, formInput = null;
                        if (modal.dataset['form']) {
                            form = document.querySelector('.form.form-' + modal.dataset['form']);
                            formInput = form ? form.querySelector('input[name="mobile"]') : null;
                        }

                        try {
                            responseData = typeof response == 'string' ? JSON.parse(response) : response;

                            if (
                                !responseData.hasOwnProperty('success')
                                || !responseData.hasOwnProperty('doc')
                            ) throw new Error('invalid data format error.');

                            if (responseData['success']) {

                                const verfiedData = responseData['doc']['verified'];

                                const code = verfiedData['code'];
                                const origin = verfiedData['origin'];

                                if (!form) onLogin(origin, code, urlRedirect);

                            } else throw new Error(responseData['message']);
                        } catch (err) {
                            is_error = true;
                            console.error(err, response);
                        } finally {

                            /* verify modal errors
             */
                            if (is_error) {

                                let msg = mappLanguages.getMessage('system.messages.varify_tel_fail', 'The code is incorrect, please try again.'); // []

                                /**
                                 * failed mobile verficated !
                                 * - output message by modal
                                 */
                                const modal = document.getElementById('modal-verify-mobile');
                                if (modal) {
                                    // block
                                    const block = modal.querySelector('.verify-block');
                                    if (block) {

                                        const _CLASS = 'verify-mobile-result';

                                        let vmresult = block.querySelector('.' + _CLASS);
                                        if (!vmresult) {

                                            vmresult = document.createElement('p');
                                            vmresult.classList = _CLASS + ' color-red';

                                            block.appendChild(vmresult);
                                        }

                                        vmresult.innerText = msg;

                                    } // wrap is text-groupㄴ

                                } // modal

                            } // is_error


                            if (form && formInput) {
                                let msg = '';

                                // if ( is_error ) {

                                //   msg = [ mappLanguages.getMessage( 'system.messages.varify_tel_fail', 'Mobile authentication failed. Please try authenticating again.' ) ];

                                //   /**
                                //    * failed mobile verficated !
                                //    * - output message by modal
                                //    */
                                //   const modal = document.getElementById('modal-verify-mobile');
                                //   if ( modal ) {

                                //     // block
                                //     const block = modal.querySelector('.verify-block');
                                //     if ( block ) {

                                //       const _CLASS = 'verify-mobile-result';

                                //       let vmresult = block.querySelector('.' + _CLASS);
                                //       if ( ! vmresult ) {

                                //         vmresult = document.createElement('p');
                                //         vmresult.classList = _CLASS + ' color-red';

                                //         block.appendChild( vmresult );
                                //       }

                                //       vmresult.innerText = msg;

                                //     } // wrap is text-groupㄴ

                                //     // .btn-resendcode
                                //   }
                                // }
                                // else {
                                if (!is_error) {

                                    msg = [mappLanguages.getMessage('system.messages.varify_tel_success', 'Mobile authentication has been completed.')];

                                    /**
                                     * success mobile verificated !
                                     */
                                    mapp.modal.open('common-message', {
                                        contents: {
                                            title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                            messages: msg
                                        }
                                    });
                                }

                                formInput.dataset['verification'] = is_error ? '0' : '1';

                                /*
              */
                                if (!is_error) {

                                    // btn-verify
                                    const row = formInput.closest('.form-group');
                                    if (row) {
                                        const t = row.querySelector('.btn-verify');
                                        if (t) t.disabled = true;
                                    }

                                    formInput.readOnly = true;

                                }
                            } // form && formInput
                        }
                    }

                    OHCAPI.verification(ajaxOptions, ajaxCallback); // 모바일 인증 번호 요청

                } else {
                    if (typeof mapp != 'undefined') mapp.modal.close();
                    else $(modal).fadeIn();
                }

            })
            .on('click', '.btn-resendcode', function (e) { // a.btn : 코드 재발송 (resend code)
                e.preventDefault();

                const modal = e.target.closest('.modal-pop');
                if (!modal) return;

                const modalKey = modal.dataset['key'];

                // create form data
                const submitData = new FormData();
                submitData.append('method', modal.dataset['method']);
                submitData.append('origin', modal.dataset['origin']); // TEST: 77079600856

                /// defined ajax options
                const ajaxOptions = {
                    method: 'POST',
                    data: submitData
                };

                /// defined ajax callback functions
                const ajaxCallback = async function (response) {
                    let responseData = null;

                    try {
                        responseData = typeof response == 'string' ? JSON.parse(response) : response;

                        if (
                            !responseData.hasOwnProperty('success')
                            || !responseData.hasOwnProperty('doc')
                            || !responseData.doc.hasOwnProperty('sendedVerification')
                        ) throw new Error('invalid data format error.');

                        if (responseData['success']) {
                            const result = responseData.doc.sendedVerification;
                            const verifData = result.hasOwnProperty('data') ? result['data'] : result;

                            const inputs = modal.querySelectorAll('.verify-block input[name="digit"]');
                            if (inputs.length) {
                                // 인증코드 HTML 삽입 ( *** 확인용 )
                                // modal.dataset['code'] = verifData['code'];
                                const code = verifData.hasOwnProperty('code') ? verifData['code'] : null;

                                if (code) {

                                    for (let i = 0; i < code.length; i++) {
                                        if (inputs[i]) inputs[i].value = code.charAt(i);
                                    }

                                } else $(inputs).val('');
                            }
                        } else throw new Error(responseData['message']);
                    } catch (err) {
                        console.error(err, response);

                        if (modal)
                            modal.dataset['invalid'] = '1'; // 모달 자동종료 및 알람 메시지 표시 플레그 활성화
                    }
                };

                OHCAPI.verification(ajaxOptions, ajaxCallback); // 모바일 인증 번호 요청

                /**
                 * 카운트 다운 모듈 정의 및 초기화
                 */
                const module = {
                    start: null,
                    end: null
                };

                if (modalKey == 'verify-mobile') {
                    /**
                     * 모바일 인증 (Verify mobile)
                     */
                    module.start = function () {
                        if (!modal) return;

                        const inputs = modal.querySelectorAll('.verify-block input[name="digit"]');
                        if (!inputs.length) return;
                        $(inputs).prop('disabled', false);

                        const block = modal.querySelector('.verify-block');
                        if (block) {
                            const _CLASS = 'verify-mobile-result';
                            let vmresult = block.querySelector('.' + _CLASS);
                            if (vmresult) vmresult.remove();
                        }
                    };

                    module.end = function () {
                        if (!modal) return;

                        const inputs = modal.querySelectorAll('.verify-block input[name="digit"]');
                        if (!inputs.length) return;
                        else $(inputs).prop('disabled', true);

                        const block = modal.querySelector('.verify-block');
                        if (block) {
                            const _CLASS = 'verify-mobile-result';
                            let vmresult = block.querySelector('.' + _CLASS);
                            if (!vmresult) {
                                /// create <p> tag
                                vmresult = document.createElement('p');
                                vmresult.classList = _CLASS + ' color-red';

                                block.appendChild(vmresult);
                            }

                            let msg = mappLanguages.getMessage('system.messages.varify_tel_fail_timeout', 'The validity time has expired. Press the Resend code.'); // []

                            vmresult.innerText = msg;
                        }
                    };

                }

                // if ( module.start ) module.start();

                /* 카운트 타이머 초기화
      */
                const counter = modal.querySelector('.time-counter');
                if (counter) {
                    /**
                     * 유효 시간 카운팅 타이머 초기화 및 설정
                     */
                    const totalTime = parseInt(counter.dataset['secondInit']);
                    if (isNaN(totalTime)) totalTime = 600; // default 600's

                    const secondToTime = function (s, format, separator) {
                        if (typeof format == 'undefined') format = "hms";
                        if (typeof separator == 'undefined') separator = ':';

                        const hh = Math.floor(s / 3600).toString().padStart(2, '0'),
                            mm = Math.floor(s % 3600 / 60).toString().padStart(2, '0'),
                            ss = Math.floor(s % 60).toString().padStart(2, '0');

                        if (format == 'hms') return `${hh}${separator}${mm}${separator}${ss}`;
                        else if (format == 'ms') return `${mm}${separator}${ss}`;
                        else return ss;
                    } // secondToTime

                    const setCounting = function (elem) {

                        const modal = document.querySelector('#modal-' + modalKey);
                        if (!modal || !elem) return;

                        if (modal.dataset['invalid'] == '1') {
                            // 모달 자동종료 및 알람 메시지 표시 플레그 활성화
                            mapp.modal.open('common-message', {
                                contents: {
                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                    messages: [mappLanguages.getMessage('system.messages.invalid_value_mobile', 'This is an incorrect number. Please check your number again.')]
                                }
                            });
                            return;
                        }

                        let second = parseInt(elem.dataset['second']);

                        if (isNaN(second)) return;
                        else second -= 1;

                        if (second < 0) {
                            if (module.end) module.end(); // timeover
                            elem.dataset['init'] = '0';
                            return;
                        }

                        let time = secondToTime(second, 'ms');
                        counter.innerHTML = time;
                        elem.dataset['second'] = String(second);
                        setTimeout(function () {
                            setCounting(elem);
                        }, 1000);
                    } // setCounting

                    const time = secondToTime(totalTime, 'ms'); // update format 'mm:ss'
                    counter.dataset['second'] = String(totalTime); // update data-second
                    counter.setAttribute('datetime', time);
                    counter.innerHTML = time;

                    if (module.start) module.start(); // resend code

                    if (!counter.dataset['init'] || counter.dataset['init'] == '0') {
                        counter.dataset['init'] = '1'; // update status 'init'
                        setCounting(counter);
                    }

                } // counter

            });
    };

    App.prototype.modal.open = function (key, args) {
        /**
         * string key
         * array args : dataset | ... others data values
         */
        if (typeof args == 'undefined') args = null;

        const modal = document.querySelector('.modal-pop');
        const modalContent = modal ? modal.querySelector('.popup-content') : null;

        if (!modalContent) return;

        const template = modal.querySelector('template[data-name="' + key + '"]');

        if (!template) return;

        modalContent.innerHTML = ''; /// create modal content sections
        modalContent.appendChild(template.content.cloneNode(true));

        modal.id = 'modal-' + key; /// set modal ID

        modal.dataset['key'] = key;
        modal.dataset['redirectUrl'] = args && args.hasOwnProperty('redirect_url') ? args.redirect_url : '';
        modal.dataset['name'] = args && args.hasOwnProperty('name') ? args.name : '';

        if (
            args
            && (
                key == "common-message"
                || key == "confirm-message"
                || key == "confirm-message--noless"
            )
        ) {
            /**
             * key : 일반 메시지 (message)
             * + args : contents [ title (String) | messages (Array) ] | labels
             */
            if (args.hasOwnProperty('contents')) {

                // 메시지 - 타이틀
                let title = args.contents.hasOwnProperty('title') ? args.contents.title : null;
                if (title) {
                    const el = modal.querySelector('.msg .msg-title, .msg-title');
                    if (el) el.innerHTML = title;
                }

                // 메시지 - 컨텐츠
                let messages = args.contents.hasOwnProperty('messages') ? args.contents.messages : null;
                if (messages) {
                    const el = modal.querySelector('.noti');

                    for (const message of messages) {
                        let p = document.createElement('p');
                        p.classList = 'text-center';
                        p.innerHTML = message;

                        if (el) el.appendChild(p);
                    }
                }
            } // endif 'contents'

            if (args.hasOwnProperty('labels')) {

                for (const key of Object.keys(args['labels'])) {

                    let _label =
                        args['labels'].hasOwnProperty(key)
                            ? args['labels'][key]
                            : null;

                    if (!_label) continue;

                    const _target = modal.querySelector('.btn-' + key);
                    if (_target) _target.innerHTML = _label; // change to confirm button label
                }
            } // endif 'lables'

        } else if (key == "verify-mobile") {
            /**
             * key : 모바일 인증 (Verify Mobile)
             * + args : method | origin
             */

            let form = args && args.hasOwnProperty('form') ? args['form'] : null;
            if (form) modal.dataset['form'] = form;

            let method = args && args.hasOwnProperty('method') ? args['method'] : '';
            let origin = args && args.hasOwnProperty('origin') ? args['origin'] : '';
            modal.dataset['method'] = method;
            modal.dataset['origin'] = origin;

            // display 'mobile'
            if ((method == 'tel' || method == 'mobile')) {

                let input = modal.querySelector('.tel');

                if (input) {
                    let val = toFormat('tel', origin);
                    if (val == '') val = '-';

                    input.innerHTML = val == '' ? '-' : val;
                }

            }

            /// 인증번호 발송 실행
            /// button : btn-resendcode
            const resender = modal.querySelector('.btn-resendcode');
            if (resender) $(resender).click(); // start count
        }

        $(modal).fadeIn();
    };

    App.prototype.modal.close = function () {
        const modal = document.querySelector('.modal-pop');
        if (!modal) return;

        const modal_name = modal.dataset['name'];

        modal.id = "";
        modal.dataset['key'] = '';
        modal.dataset['name'] = '';
        modal.dataset['redirectUrl'] = '';
        for (const key in modal.dataset) {
            delete modal.dataset[key];
        } // delete element dataset all

        $(modal).fadeOut();

        if (modal_name == 'add_to_cart')
            window.location.reload(true); /// reload pages
    };


    /* App:contents 풋터 설정
  */
    App.prototype.contents = {};
    App.prototype.contents.init = [];
    App.prototype.contents.resize = [];

    /**
     * App.init :: 공통 - 입력 박스 (inputs)
     */
    App.prototype.contents.init.push(function () {

        $('body').on('keydown', 'input', function (e) {
            const target = e.target;
            if (target.value == '' && e.keyCode == 8) {
                const elem = target.previousElementSibling;
                if (elem) $(elem).focus();
            }
        })
            .on('keyup', 'input[maxlength]', function (e) {

                const target = e.target;
                const maxLength = parseInt(target.getAttribute('maxlength'));
                if (isNaN(maxLength)) return;

                let elem = null;

                if (target.value.length == maxLength) elem = target.nextElementSibling;

                if (!elem) return;
                else $(elem).focus();
            })
            .on('focus keyup', 'input[type="tel"], input[type="mobile"]', function (e) {

                let value = toFormat('tel', e.target.value);
                e.target.value = value;

                // let value = e.target.value;
                // value = value.replace(/[^0-9]/g, ''); // input only number

                // if ( value == "" ) return;
                // else if ( value.charAt(0) != '7' ) value = '7' + value; /// append '7' ( national code )
                // value = '+' + value; // value.substring( 0, 11 ); /// Extract only 11 characters

                // if ( value.length == 11 ) value = value.replace(/^(\+\d{1})(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1($2)$3-$4-$5'); /// 'tel' value formatting
                // else value = value.replace(/^(\+\d{1})(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1($2)$3-$4-$5'); /// 'tel' value formatting

                // e.target.value = value;

            });

    });

    // App.init :: 공통 - 일반 폼 / 컨텍트 폼 초기화(Contact-Form7)
    App.prototype.contents.init.push(function () {

        /* 기본 폼 ( Forms )
     *   - 개인정보 동의 확인 (privacy acceptance confirm) : '개인정보 동의 확인' 체크가 있는 경우, submit 비활성화
    */
        document.querySelectorAll('.form').forEach(function (form) {

            // 개인정보 동의 확인 (privacy acceptance confirm)
            
            let confirmed = form.elements ? form.elements['privacy-acceptance-confirm'] : null;
            if (confirmed) {
                form.querySelectorAll('*[type="submit"]').forEach(function (t) {
                    // deactived 'submit' (init)
                    t.disabled = true;
                });
            } // confirmed

            // 회원가입 폼 (Form: Signup)
            if (form.classList.contains('form-signup')) {

                /**
                 * bind a click event
                 */
                // window.location.replace( '/logout?redirect_url=' + encodeURIComponent(targetLink) ); // call page 'logout' !
                //       return;


                // $('a').off('click').on('click', function(e) {
                //   e.preventDefault(); // 이벤트 전달 방지

                //   const target = e.target;
                //   const targetLink = target.href; // current click link

                //   mapp.modal.open('confirm-message', {
                //     contents: {
                //       title: mappLanguages.getMessage( 'system.title.noti', 'Notification' ),
                //       messages: [
                //         mappLanguages.getMessage( 'system.messages.confirm_warn_signup_stop', 'If you stop signing up, you will be automatically logged out.' )
                //       ]
                //     },
                //     // redirect_url: wp_ohc.home_url + path,
                //     labels: {
                //       confirm: mappLanguages.getMessage( 'system.messages.confirm_ok', 'Yes' ),
                //       cancel: mappLanguages.getMessage( 'system.messages.confirm_cancel', 'Cancel' )
                //     }
                //   });

                //   /**
                //    * bind modal confirm buttons
                //    */
                //   const modal = document.querySelector('.modal-pop');
                //   const modalContents = modal ? modal.querySelector('.popup-content') : null;
                //   if ( modalContents ) {

                //     $(modalContents).on('click', '.btn-confirm', function(e) {
                //       e.stopPropagation(); // stop events

                //       window.location.replace( '/logout?redirect_url=' + encodeURIComponent(targetLink) ); // call page 'logout' !
                //       return;
                //     });

                //   }
                // });

            } // Form: Signup

            /**
             * set intlTelinput
             */
            Array.from(form.querySelectorAll('input[name="tel"], input[name="mobile"]')).forEach(function (input) {


                let current_value = input.value.trim();
                // if ( current_value == '' || current_value.charAt(0) !== '+' ) current_value = '+' + current_value; // added '+'

                // init intl-tel-input
                const telInput = setIntlTelInput(input, {
                    formatOnDisplay: false,
                    initialCountry: 'us',
                    utilsScript: (typeof wp_ohc != 'undefined' ? wp_ohc.home_url : '') + "/wp-content/themes/ohctheme/assets/plugins/intlTelInput/js/utils.js",
                });

                /**
                 * bind intl-tel-input object
                 */
                if (telInput) {

                    const callbacks = {

                        countryChange: function (input, data) {

                            if (!data || !data.hasOwnProperty('name')) data = null; // data empty == null

                            input.dataset['countryName'] = data ? data.name : ''; // country name
                            input.dataset['countryIso2'] = data ? data.iso2 : ''; // country iso2
                            input.dataset['dialCode'] = data ? data.dialCode : ''; // dial code

                            return true;
                        }

                    };

                    // defined variables
                    // const countryData = telInput.getSelectedCountryData();

                    /* event bind: change country */
                    input.addEventListener("countrychange", function (e) {
                        callbacks.countryChange(e.target, telInput.getSelectedCountryData());
                    });

                    input.addEventListener("input", function (e) {

                        let value = e.target.value.trim();
                        // telInput.setNumber( toFormat( 'tel', value == '' ? '7' : value ) );

                        const data = telInput.getSelectedCountryData();
                        if (data && data.dialCode == '7') telInput.setCountry('kz');

                    });

                    if (!input.dataset['init'] || input.dataset['init'] == '1') {
                        telInput.setNumber('+7'); // init country (default value)
                        telInput.setCountry('kz'); // init country (default value)
                    }


                } // telInput

                // var instance = window.intlTelInputGlobals.getInstance(input);
                // console.log(instance.getSelectedCountryData()); // 현재 선택된 국가 정보 출력

            });

        });

        /**
         * 폼 공통 ( Form commons )
         */
        $('.form').on('click', '.toggler-display-passowrd', function (e) {

            /// toggled status
            const target = e.target;
            if ($(target).hasClass('active')) $(target).removeClass('active');
            else $(target).addClass('active');

            /// 토글 : 비밀번호 보이기 상태
            const formGroup = this.closest('.form-group');
            if (formGroup) {

                let current_type =
                    inputs = null;

                for (let type of ['text', 'password']) {

                    current_type = type;
                    inputs = formGroup.querySelectorAll('input[type="' + type + '"]');
                    if (inputs.length) break;

                } // endfor

                inputs.forEach(function (input) {
                    input.setAttribute('type', current_type == 'text' ? 'password' : 'text');
                });

            } else return;
        })
            .on('change', 'input[name="privacy-acceptance-confirm"]', function (e) {
                const form = e.target.closest('.form');
                if (!form) return;
                form.querySelectorAll('*[type="submit"]').forEach(function (t) {
                    t.disabled = e.target.checked ? false : true;
                });
            })
            .on('click', 'a.sns-signin', function (e) {
                /**
                 * Bind sns signin a(button)
                 */
                if (typeof wpApi === 'undefined' || e.target.href.indexOf('#') === -1) return false;
                e.preventDefault();

                let redirect_url = '';
                const form = e.target.closest('.form');
                if (form.action && form.action.indexOf('/myinfo-social') !== -1) redirect_url = '/myinfo-social';
                else if (form.action && form.action.indexOf('/myinfo') !== -1) redirect_url = '/myinfo';

                /**
                 * get redirect URL
                 */
                let q_redirect_url = getURIQuery('redirectUrl');
                if (q_redirect_url && q_redirect_url.trim() !== '') {
                    q_redirect_url = decodeURIComponent(q_redirect_url).split('/');
                    q_redirect_url = q_redirect_url.filter(
                        function (path) {
                            return path.trim() !== '';
                        }
                    );

                    q_redirect_url = q_redirect_url.join('/');

                    if (q_redirect_url && q_redirect_url != '')
                        redirect_url = '/' + q_redirect_url;
                }

                const hash = e.target.href.split('#')[1]; // google | facebook | apple

                if (hash) {
                    const submitData = new FormData();
                    submitData.append('redirect_url', redirect_url);
                    submitData.append('sns', 1); // append submit data key, value
                    submitData.append('type', hash); // append submit data key, value

                    /// defined ajax options
                    const ajaxOptions = {
                        method: 'POST',
                        data: submitData
                    };

                    /* defined ajax completed callback function
        */
                    const ajaxCallback = async function (response) {

                        let responseData = null;

                        try {

                            if (typeof response == 'string') {

                                document.location.href = response;

                            } else {
                                responseData = JSON.parse(response);
                                throw new Error(responseData['message']);
                            }

                        } catch (err) {
                            /// console.error('Error:', err);
                            console.error(err, response);
                        }
                    }

                    OHCAPI.signin(ajaxOptions, ajaxCallback);

                }

                // OHCAPI.signin ( ajaxOptions, ajaxCallback );


            })
            .on('submit', function (e) {
                /**
                 * Bind form submit
                 */
                if (typeof wpApi === 'undefined') return false;
                e.preventDefault(); // stopped submit

                const form = typeof e.currentTarget !== 'undefined' ? e.currentTarget : null;
                if (!form) return;

                /**
                 * 폼 처리 관련 함수
                 * Form process related functions.
                 */
                const formOutput = function (level, message) {

                    if (this.tagName && this.tagName.toLowerCase() == 'form') {
                        /* output by form result text
           */
                        const form = this;
                        const formText = form.querySelector('.form-text');

                        if (formText) {
                            for (const child of formText.children) {
                                formText.removeChild(child);  // remove output text boxes
                            }

                            let ent = document.createElement('p');
                            ent.classList = 'text text-' + level;
                            ent.innerText = message;

                            formText.appendChild(ent);
                            return;
                        } // exsist form
                    } else {
                        /* output by input group
          */
                        const target = this; // input ...
                        const targetWrap = target ? target.closest('.form-group') : null;
                        if (targetWrap) {

                            let txtwrap = targetWrap.querySelector('.info');
                            if (!txtwrap) {
                                txtwrap = document.createElement('div');
                                txtwrap.classList = 'info';

                                targetWrap.appendChild(txtwrap); // append 'info' element
                            } else if (message == null) {
                                // remove elements
                                txtwrap.remove();
                                return;
                            }

                            /**
                             * update message
                             */
                            let classes = '';
                            if (level === true || level == 'ok' || level == 'success') classes = 'color-blue';
                            else classes = 'color-red';

                            txtwrap.innerHTML = '<sm class="' + classes + '">' + message + '</sm>'; // clear inner HTML tags


                        } // exsist target (input ...)

                    }

                    console.info(level, message); // output debug log
                };

                const getFormData = function (form, fields, camelcase) {
                    /**
                     * fields [ object ... ] : type | name | required
                     */
                    if (typeof camelcase == 'undefined') camelcase = false;

                    let checked = false;
                    const submitData = new FormData();

                    for (const field of fields) {
                        checked = false;

                        let type = field['type'];
                        let name = field['name'];
                        const requried = field.hasOwnProperty('required') && field.required == 1 ? 1 : 0; // fixed required

                        let input, value;
                        input = value = null;

                        switch (type) {
                            case 'text':
                            case 'password':
                            case 'email':
                            case 'tel':
                                input = form.querySelector('input[name="' + name + '"]');
                                value = input ? input.value.trim() : '';

                                if (type == "tel" && value) {
                                    // only number
                                    value = value.replace(/[^0-9]/g, '');
                                } else if (type == 'birthdate' && value) {
                                    // DD/MM/YYYY
                                    let tmp = value.split('/');
                                    tmp.reverse();
                                    value = tmp.join('');
                                }
                                break;

                            case 'radio':
                                input = form.querySelector('input[name="' + name + '"]:checked');
                                value = input ? input.value : null;
                                break;

                            default : // ohters element
                                input = form.querySelector(type + '[name="' + name + '"]');
                                value = input ? input.value : null;
                                break;
                        }

                        if (input && input.disabled) continue; // 사용하지 않음 - 업데이트 전용 속성

                        if (input && ($(input).hasClass('required') || requried)) {

                            /**
                             * check for requried input value !
                             */

                            if (!value || value == '') {

                                formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.invalid_value_required', 'This is a required field.'));

                                input.focus(); // input focus

                                /* opend alter message !
               */
                                mapp.modal.open('common-message', {
                                    contents: {
                                        title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                        messages: [mappLanguages.getMessage('system.messages.invalid_value_required', 'This is a required field.')]
                                    }
                                });

                                break;
                            }
                        }
                        checked = true;


                        if (camelcase === true) {
                            name = name.replace(/_([a-z])/g, function (match, p1) {
                                return p1.toUpperCase();
                            });
                        }

                        submitData.append(name, value); // append submit data key, value
                    }

                    return checked ? submitData : null;

                };


                if ($(form).hasClass('form-login') || $(form).hasClass('form-signin')) {
                    /**
                     * 로그인 ( Login, Signin )
                     */
                    if ($(form).hasClass('type-email')) { // Login by email, password

                        const fields = [
                            {type: 'email', name: 'email', required: 1},
                            {type: 'password', name: 'password', required: 1}
                        ];

                        const submitData = getFormData(form, fields);
                        if (submitData && submitData.entries().next().value) {

                            let msg_error = null; // check error message

                            /**
                             * check submit value column : email
                             */
                            const email = submitData.get('email');
                            if (!email) {
                                let input = form.querySelector('input[name="email"]');
                                if (input) input.focus();

                                msg_error = mappLanguages.getMessage('system.messages.enter_email', 'Please provide a valid email address.');
                            }

                            /**
                             * check submit value column : passowrd
                             */
                            const pw = submitData.get('password');
                            if (!pw) {
                                let input = form.querySelector('input[name="password"]');
                                if (input) input.focus();

                                msg_error = mappLanguages.getMessage('system.messages.enter_password', 'Enter your password.');
                            }

                            if (msg_error != null) {
                                formOutput.call(form, 'warn', msg_error);
                                return;
                            }

                            /// defined ajax options
                            const ajaxOptions = {method: form.method, data: submitData};

                            /* defined ajax completed callback function
            */
                            const ajaxCallback = async function (response) {

                                try {

                                    responseData = typeof response == 'string' ? JSON.parse(response) : response;

                                    if (!responseData.hasOwnProperty('success'))
                                        throw new Error('invalid data format error.');

                                    if (responseData['success']) {
                                        /// login success.

                                        if (typeof wp_ohc != 'undefined')
                                            document.location.href = wp_ohc.home_url; // redirect Home
                                    } else {
                                        /// login failed.
                                        throw new Error(responseData['message']);
                                    }

                                } catch (err) {
                                    console.error(err, response);
                                    formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.check_email_or_password', 'Sorry, incorrect email or password. Try again.'));
                                }
                            }

                            OHCAPI.signin(ajaxOptions, ajaxCallback);
                        }

                    } else { // Login by mobile auth

                        const fields = [
                            {type: 'tel', name: 'tel', required: 1}
                        ];

                        const submitData = getFormData(form, fields);
                        if (submitData && submitData.entries().next().value) {

                            let tel = submitData.get('tel') // TEST: 77079600856
                            tel = (tel.charAt(0) !== '+' ? '+' : '') + tel;
                            submitData.delete('tel');

                            submitData.append('mobile', tel);
                            submitData.append('for', 'verification'); // verification

                            /// append mobile code "mobileCode"
                            /// find iunput and created instance IntlTelInput
                            let input = form.querySelector('input[name="tel"], input[name="mobile"]');
                            if (input && input.dataset['dialCode']) {
                                const telInput = intlTelInputGlobals.getInstance(input);
                                const countryData = telInput.getSelectedCountryData();

                                submitData.append('mobileCode', '+' + countryData.dialCode);

                                submitData.set(
                                    'mobile',
                                    toFormatPhoneNumbers('+' + countryData.dialCode, tel)
                                ); // to formating phone numbers
                            }

                            /**
                             * compared dial-code
                             */
                            if (
                                tel == ''
                                || tel == '+'
                                || (input.dataset['dialCode'] && tel == ('+' + input.dataset['dialCode']))
                            ) {
                                input.focus();
                                return;
                            }

                            /**
                             * 모바일 번호 중복 확인 ( 사용 중인 번호인 경우 )
                             *   - GET
                             */
                                // tel = submitData.get('mobile');
                                // if ( tel )
                                //     submitData.set( 'mobile', encodeURIComponent(tel) );


                                /// defined ajax options
                            const ajaxOptions = {
                                    method: 'POST',
                                    data: submitData
                                };

                            /// defined ajax callback
                            const ajaxCallback = async function (response) {
                                let responseData = null;

                                try {

                                    responseData = typeof response == 'string' ? JSON.parse(response) : response;

                                    if (
                                        !responseData.hasOwnProperty('success')
                                        || !responseData.hasOwnProperty('doc')
                                        || !responseData.doc.hasOwnProperty('users')
                                    ) throw new Error('invalid data format error.');

                                    if (responseData['success']) {

                                        const users = responseData.doc.users;

                                        if (!users.hasOwnProperty('length') || !users.length) {
                                            /**
                                             * 회원 검색 실패 (모바일)
                                             */

                                            mapp.modal.open('common-message', {
                                                contents: {
                                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                                    messages: [
                                                        mappLanguages.getMessage('system.messages.not_found_user_from_signup', 'Not a member yet? Sign up now and experience exclusive benefits.')
                                                    ]
                                                },

                                                redirect_url: wp_ohc.home_url + (wp_ohc.home_url.endsWith('/') ? '' : '/') + 'sign-up?mobile=' + encodeURIComponent(tel), // + 20240305
                                                labels: {
                                                    confirm: mappLanguages.getMessage('system.title.signup', 'Sign Up'),
                                                }
                                            });
                                        } else {
                                            /**
                                             * 회원 검색 성공 (모바일)
                                             */
                                            let _method = users.hasOwnProperty('method') ? users['method'] : 'mobile'; // default method is 'mobile'
                                            let _origin = users.hasOwnProperty('origin') ? users['origin'] : null;

                                            if (
                                                _method == 'mobile'
                                                && _origin
                                                && _origin != ''
                                                && _origin.charAt(0) != '+'
                                            ) _origin = '+' + _origin;

                                            // verification mobile modal open
                                            mapp.modal.open('verify-mobile', {method: _method, origin: _origin});

                                        }
                                    } else {
                                        // signup failed
                                        throw new Error(responseData['message']);
                                    }

                                } catch (err) {
                                    console.error(err, response);
                                    formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.invalid_value_mobile', 'Please provide a valid mobile phone number.'));
                                }
                            }

                            OHCAPI.get_users(ajaxOptions, ajaxCallback); // 모바일 인증 번호 요청
                        } else {
                            // 메시지: 휴폰 번호를 입력하세요.
                            formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.enter_mobile', 'Enter your mobile phone number.'));
                        }
                    }

                } else if ($(form).hasClass('form-signup')) {
                    /**
                     * 회원가입 ( Signup )
                     */
                    const fields = [
                        {type: 'text', name: 'first_name', required: 1},
                        {type: 'text', name: 'mid_name'},
                        {type: 'text', name: 'last_name', required: 1},
                        {type: 'tel', name: 'mobile', required: 1},
                        {type: 'email', name: 'email', required: 1},
                        {type: 'radio', name: 'gender', required: 1},
                        {type: 'text', name: 'birthdate', required: 1}, /// + 2024.06.18
                        // { type: 'text', name: 'city' },
                        // { type: 'select', name: 'country' }, // country -> locale
                        {type: 'password', name: 'password', required: 1},
                        {type: 'password', name: 'password_confirm', required: 1},
                        {type: 'radio', name: 'promotion_email'},
                        {type: 'radio', name: 'promotion_sms'}
                    ];

                    if (form.dataset['updated'] && form.dataset['updated'] == '1') {
                        /**
                         * 폼: 사용자 프로필 정보 업데이트
                         * form: update user profile
                         */
                        for (const field of fields) {

                            /*
            // // 모바일 인증 임시 해제 ( 2024.03.25 )
            // if (
            //   field.name != 'mobile'
            //   && field.hasOwnProperty('required') ) field.required = 0;
            */
                            /* unrequired input mobile(tel)
            */
                            if (field.hasOwnProperty('required')) field.required = 0;

                        }

                        // console.log;ongamepadconnected( field );

                        // const input = form.querySelector('input[name="password"]');
                        // if ( input ) input.disabled = true;

                        // console.log( input.disabled );
                    }

                    const submitData = getFormData(form, fields, true); // + used camelcase

                    if (submitData && submitData.entries().next().value) {

                        // defined commons variable
                        let msg_error = input = null;

                        /**
                         * Check name format (first_name, last_name)
                         */

                        for (let key of ['first_name', 'last_name']) {

                            let value = submitData.get(toCamelCase(key));

                            if (!value || !isFormat(key, value)) {
                                // invalid value
                                if (key == "first_name") {
                                    msg_error = mappLanguages.getMessage('system.messages.invalid_value_name_first_format_length_insuff', 'First name should contain only letters and be between 2 and 20 characters long.');
                                } else {
                                    msg_error = mappLanguages.getMessage('system.messages.invalid_value_name_last_format_length_insuff', 'Last name should contain only letters and be between 2 and 20 characters long.');
                                }

                                if (msg_error != null) {

                                    input = form.querySelector('input[name="' + key + '"]');

                                    if (input) {
                                        formOutput.call(input, 'warn', msg_error);
                                        input.focus();

                                        /// + append modal popup
                                        mapp.modal.open('common-message', {
                                            contents: {
                                                title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                                messages: [msg_error]
                                            }
                                        });
                                    }

                                    break;
                                } // output messages

                            }

                        } // checked first / last name
                        if (msg_error) return; // stop submit process

                        /**
                         * Check 'mobile' verify code
                         */
                        let is_verification = false;
                        let tel_dial_code = null;

                        input = form.querySelector('input[name="mobile"]');
                        /* *******   *//////
                        if (input
                            && (!input.dataset['verification'] || input.dataset['verification'] != '1')
                            && input.value.trim() != '' // + 2024.03.25 entered mobile numbers only
                        ) {
                            input.focus(); /// focusing input

                            mapp.modal.open('common-message', {
                                contents: {
                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                    messages: [mappLanguages.getMessage('system.messages.invalid_verify_mobile', 'Number verification is required.')]
                                }
                            });

                            return;
                        } else is_verification = true;
                        is_verification = true;

                        // submitData.set( 'mobile', input.value ); /// ****

                        if (input.dataset['dialCode']) tel_dial_code = '+' + input.dataset['dialCode']; // default dial code
                        else tel_dial_code = '+7'; // default dial code


                        let mobile = submitData.get('mobile');
                        if (mobile) {
                            mobile = toFormatPhoneNumbers(tel_dial_code, mobile); // to formating phone numbers
                            submitData.set('mobile', mobile);
                        }

                        submitData.append('mobile_isVerified', is_verification);
                        submitData.append('isVerifiedMobile', is_verification);
                        submitData.append('mobileCode', tel_dial_code); // ****/


                        /**
                         * Check 'email'
                         */
                        let email = submitData.get('email');

                        if (
                            !email
                            || email.trim() == ''
                            || !isFormat('email', email)
                        ) {
                            const input = form.querySelector('input[name="email"]');
                            if (input && !input.disabled) { /// input enabled
                                input.focus();

                                mapp.modal.open('common-message', {
                                    contents: {
                                        title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                        messages: [mappLanguages.getMessage('system.messages.invalid_value_email', 'Be 8 to 20 Characters long')]
                                    }
                                });
                                return
                            }
                        }

                        /**
                         * Compare 'password' and 'password_confirm' values
                         */
                        let password = submitData.get('password');
                        let password_confirm = submitData.get('passwordConfirm');

                        if (password && password_confirm) {
                            /**
                             * chcked 'password' value format
                             *   - 8 ~ 16 length
                             *   - for in number
                             *   - for in letter
                             *   - Not be identical to your email address
                             */

                            if (password.length < 8 || password.length > 20) {
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password_length', 'Be 8 to 20 Characters long');
                            } else if (!/\d/.test(password)) {
                                // for in number
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password_contain_num', 'Contain a number');
                            } else if (!/[^0-9]/.test(password)) { // /[!@#$%^&*(),.?":{}|<>]/ : 특수기호
                                // for in letter
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password_contain_chars', 'Contain a letter');
                            } else if (password !== password_confirm) {
                                // Does not match confirm password
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password_confirm', 'Passwords do not match.');
                            } else if (email == password) {
                                // Not be identical to your email address
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password_same_email', 'Not be identical to your email address.');
                            } else if (!isFormat('password', password)) {
                                msg_error = mappLanguages.getMessage('system.messages.invalid_value_password', 'Please enter a valid password.');
                            }
                            // else if ( ! /[!@#$%^&*(),.?":{}|<>]/.test(password) ) { //
                            //   // for in 특수기호
                            //   msg_error = mappLanguages.getMessage( 'system.messages.invalid_value_password_contain_chars', 'Contain a letter' );
                            // }

                            if (msg_error) {

                                mapp.modal.open('common-message', {
                                    contents: {
                                        title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                        messages: [msg_error]
                                    }
                                });

                                const input = form.querySelector('input[name="password"]');
                                if (input) input.focus();

                                return;
                            }
                        } // end if password

                        /**
                         * undefined 'username',
                         * the ID value from 'email' is applied by default.
                         */
                        // if ( ! submitData.get('username')  ) {
                        //   const email = submitData.get('email');
                        //   let username = email ? email.split('@')[0] : ''

                        //   if ( username != '' ) {
                        //     username = toFormat( 'username', username );
                        //   }

                        //   submitData.append( 'username', username );
                        // }

                        if (form.dataset['uid'] && form.dataset['updated']) {
                            /**
                             * 기존 회원 정보 업데이트
                             * - Check only changed values
                             */
                            const user = $(form).data('user'); // user original information
                            if (user) {
                                const exclusions = [];

                                for (const pair of submitData.entries()) {

                                    let key = pair[0];
                                    let value = pair[1];
                                    let origin = null; // compare target value

                                    if (['uid', 'username'].indexOf(key) !== -1) {
                                        exclusions.push(key);
                                        continue; // exclude
                                    } else if (!value || value == '') value = null;

                                    if (['mobile', 'email'].indexOf(key) !== -1) {
                                        origin = user[key == 'mobile' ? 'mobiles' : 'emails'];
                                        if (typeof origin == 'undefined' || !origin || !origin.length) origin = null;
                                        else origin = origin[0]['value'];

                                        if (key == 'mobile' && origin)
                                            origin = origin.replace(/[^0-9]/g, ''); // input only number
                                    } else if (
                                        user.hasOwnProperty('_profile')
                                        && user['_profile'].hasOwnProperty(key)
                                    ) origin = user['_profile'][key]; // set origin user profile value

                                    if (['promotionEmail', 'promotionSms'].indexOf(key) !== -1) {

                                        if ((origin && value == '1') || (!origin && value == '0')) exclusions.push(key); // append exclusion list
                                    } else if (value == origin) exclusions.push(key); // append exclusion list
                                } // end for submitData

                                exclusions.map(function (key) {

                                        if (key == 'gender') return; // * 성별 생략
                                        submitData.delete(key);
                                    }
                                ); // exclusion key-value set from formdata

                            } // exsists 'user' data cache

                            submitData.append('uid', form.dataset['uid']); // append 'uid'
                        }

                        /// defined ajax options
                        const ajaxOptions = {
                            method: form.method,
                            data: submitData
                        };

                        /// test030507@gmail.com
                        /// +7(70)003-05-07
                        const ajaxCallback = async function (response) {
                            let responseData = null;

                            try {

                                responseData = typeof response == 'string' ? JSON.parse(response) : response;

                                if (!responseData.hasOwnProperty('success')) throw new Error('invalid data format error.');

                                if (responseData['success']) {
                                    // signup success

                                    mapp.modal.open('signup-success');
                                } else {
                                    // signup failed
                                    throw new Error(responseData['message']);
                                }

                            } catch (err) {
                                console.error(err, response);

                                /* output error message, at modal (popup) !
               */
                                // 모든 회원가입 에러를 모달로 표시
                                console.log('[DEBUG] Error caught for modal display:', err.message);
                                let errorMessage = '';
                                let translationKey = '';
                                
                                if (err.message) {
                                    // 이메일 중복 에러
                                    if (err.message.includes('이미 등록된 이메일입니다') ||
                                        err.message.includes('Email should be unique') ||
                                        err.message.includes('이메일')) {
                                        translationKey = 'system.messages.signup_email_already_exists';
                                        errorMessage = 'WPML 코드로 기존에 가입한 내역이 있는 이메일입니다.';
                                    }
                                    // CURL 타임아웃 에러
                                    else if (err.message.includes('CURL Error (28)') ||
                                             err.message.includes('Operation timed out') ||
                                             err.message.includes('timeout')) {
                                        translationKey = 'system.messages.signup_connection_timeout';
                                        errorMessage = '서버 연결 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.';
                                    }
                                    // 서버 연결 실패 에러
                                    else if (err.message.includes('Failed to connect') ||
                                             err.message.includes('connection') ||
                                             err.message.includes('network')) {
                                        translationKey = 'system.messages.signup_connection_timeout';
                                        errorMessage = '서버 연결 시간이 초과되었습니다. 잠시 후 다시 시도해주세요.';
                                    }
                                    // 기타 서버 에러
                                    else {
                                        translationKey = 'system.messages.signup_server_error';
                                        errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
                                    }
                                } else {
                                    translationKey = 'system.messages.signup_server_error';
                                    errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
                                }
                                
                                console.log('[DEBUG] Opening modal with:', {
                                    translationKey: translationKey,
                                    errorMessage: errorMessage,
                                    mappExists: typeof mapp !== 'undefined',
                                    modalExists: typeof mapp.modal !== 'undefined'
                                });
                                
                                mapp.modal.open('common-message', {
                                    contents: {
                                        title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                        messages: [mappLanguages.getMessage(translationKey, errorMessage)]
                                    }
                                });
                            }

                        };
                        OHCAPI.signup(ajaxOptions, ajaxCallback);

                    }

                    // mapp.modal.open('signup-success');
                } else if ($(form).hasClass('form-find-password')) {
                    /**
                     * Find password
                     */

                    const fields = [
                        {type: 'email', name: 'email', required: 1}
                    ];

                    const submitData = getFormData(form, fields);
                    if (submitData && submitData.entries().next().value) {

                        /// defined ajax options
                        const ajaxOptions = {data: submitData};

                        /* defined ajax completed callback function
          */
                        const ajaxCallback = async function (response) {

                            let responseData = null;

                            try {

                                responseData = typeof response == 'string' ? JSON.parse(response) : response;

                                if (!responseData.hasOwnProperty('success'))
                                    throw new Error('invalid data format error.');

                                if (responseData['success']) {

                                    /**
                                     * 비밀번호 리셋 메일 발송 또는 리셋 권한 성공
                                     */
                                    let redirect_url = wp_ohc.home_url;
                                    /*
                이메일 발송 -> 메시지 팝업 창 -> 로그인 페이지로 이동
                */
                                    redirect_url += '/sign-in-email';

                                    mapp.modal.open('common-message', {
                                        // redirect_url: redirect_url,
                                        contents: {
                                            title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                            messages: [mappLanguages.getMessage('system.messages.send_mail', 'Sent you an email.')]
                                        }
                                    });


                                    /* 이메일 발송 수정 늦어질 경우, 사이트 내 직접 수정 코드 추가

                let token = getURIQuery( 'token', responseData.doc.link );
                redirect_url += '/find/password-reset/' + ( token ? '?token=' + token : '' ); // * 이메일 발송 수정 늦어질 경우, 사이트 내에서 직접 수정

                document.location.href = redirect_url;
                */

                                } else throw new Error(responseData['message']);

                            } catch (err) {
                                console.error(err, response);
                                formOutput.call(form, 'warn', err); // ***
                            }

                        };
                        OHCAPI.find_password(ajaxOptions, ajaxCallback);
                    } else {
                        formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.enter_email', 'Please provide a valid email address.'));
                    }
                } else if ($(form).hasClass('form-find-password-reset')) {
                    /**
                     * Find password reset
                     */

                    const token = getURIQuery('token');
                    if (!token) document.location.href = wp_ohc.home_url + '/find/password-reset-failed/';

                    const fields = [
                        {type: 'password', name: 'password', required: 1},
                        {type: 'password', name: 'password_confirm', required: 1}
                    ];

                    const submitData = getFormData(form, fields);
                    if (submitData && submitData.entries().next().value) {

                        let pw = submitData.get('password');
                        let pw_confirm = submitData.get('password_confirm');

                        if (pw !== pw_confirm) {
                            // 비밀번호 일치하지 않음
                            formOutput.call(form, 'warn', mappLanguages.getMessage('system.messages.invalid_value_password', 'Invalid password. Please, check password.'));

                            return;
                        }

                        submitData.append('token', token); // append auth token

                        /// defined ajax options
                        const ajaxOptions = {data: submitData};

                        /* defined ajax completed callback function
          */
                        const ajaxCallback = async function (response) {

                            let responseData = null;

                            let modal_redirect_url = '', modal_messages = [];

                            try {

                                responseData = typeof response == 'string' ? JSON.parse(response) : response;

                                if (!responseData.hasOwnProperty('success'))
                                    throw new Error('invalid data format error.');

                                if (responseData['success']) {
                                    modal_redirect_url = wp_ohc.home_url + '/sign-in-email';
                                    modal_messages.push(mappLanguages.getMessage('system.messages.change_password_success', 'Password change was successful. Please log in again.'));
                                } else throw new Error(responseData['message']);

                                // if ( responseData['success'] ) {

                                //   fetch( responseData.doc.link, {
                                //     headers: { 'Content-Type': 'application/json' },
                                //     method: 'PATCH',
                                //     type: 'PATCH',
                                //     body: JSON.stringify({ password : responseData.doc.password } ),
                                //   })
                                //   .then( function( _response ) {
                                //     console.log(_response); ///////////
                                //   } );

                                // }
                                // else throw new Error(responseData['message']);

                            } catch (err) {
                                console.error(err, response);
                                modal_messages.push(mappLanguages.getMessage('system.messages.change_password_fail', 'Password change failed.(' + err.message + ')'));
                            }

                            /// 메시지 알람 모달 팝업
                            mapp.modal.open('common-message', {
                                redirect_url: modal_redirect_url,
                                contents: {
                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                    messages: modal_messages
                                }
                            });
                        }

                        OHCAPI.find_password_reset(ajaxOptions, ajaxCallback);

                    }

                }

            });

        $('.form.form-signup')
            .on('click', '.btn-verify', function (e) {
                const form = e.target.closest('form');
                const input = form ? form.querySelector('input[name="mobile"]') : null;
                if (!form || !input) return;
                else input.dataset['verification'] = '0'; // default invalid value set

                const method = 'mobile';
                let mobile = input.value.replace(/[^0-9]/g, ''); // origin
                if (!mobile) return input.focus();
                else mobile = (mobile.charAt(0) !== '+' ? '+' : '') + mobile;

                const submitData = new FormData();

                if (mobile) {
                    /**
                     * get seaerch dialcodes
                     * + append mobile code "mobileCode"
                     * + find iunput and created instance IntlTelInput
                     */
                    const telInput = window.intlTelInputGlobals.getInstance(input);
                    if (telInput) {
                        const countryData = telInput.getSelectedCountryData();
                        const dialcode = countryData.dialCode;

                        if (dialcode && mobile.indexOf('+' + dialcode) === -1) mobile = mobile.replace('+', '+' + dialcode);

                        submitData.append('mobileCode', '+' + dialcode); // append mobileCode
                        mobile = toFormatPhoneNumbers('+' + dialcode, mobile); // to formating phone numbers

                        if (mobile == '+' + dialcode) {
                            // alert('ok');
                            // telInput.focus();

                            // invalid_value_mobile

                            mapp.modal.open('common-message', {
                                contents: {
                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                    messages: [mappLanguages.getMessage('system.messages.invalid_value_mobile', 'ease provide a valid mobile phone number.')]
                                }
                            });

                            input.focus(); // on foucs input

                            return;
                        }

                    }

                }

                submitData.append('mobile', mobile);
                submitData.append('for', 'verification');

                /**
                 * 모바일 번호 중복 확인 ( 사용 중인 번호인 경우 )
                 *   - GET
                 */

                    /// defined ajax options
                const ajaxOptions = {method: 'POST', data: submitData};

                /// defined ajax callback
                const ajaxCallback = async function (response) {
                    let responseData = null;

                    try {

                        responseData = typeof response == 'string' ? JSON.parse(response) : response;

                        if (
                            !responseData.hasOwnProperty('success')
                            || !responseData.hasOwnProperty('doc')
                            || !responseData.doc.hasOwnProperty('users')
                        ) throw new Error('invalid data format error.');

                        if (responseData['success']) {

                            const users = responseData.doc.users;

                            if (!users.hasOwnProperty('length') || !users.length) {
                                /**
                                 * 회원 검색 실패 (모바일) - 사용 가능 (회원가입)
                                 */
                                let _method = users.hasOwnProperty('method') ? users['method'] : 'mobile'; // default method is 'mobile'
                                let _origin = users.hasOwnProperty('origin') ? users['origin'] : null;

                                if (
                                    _method == 'mobile'
                                    && _origin
                                    && _origin != ''
                                    && _origin.charAt(0) != '+'
                                ) _origin = '+' + _origin;

                                // verification mobile modal open
                                mapp.modal.open('verify-mobile', {form: 'signup', method: _method, origin: _origin});
                            } else {

                                /**
                                 * 회원 검색 성공 (모바일) - 사용 불가 (회원가입)
                                 */
                                // let _method = users.hasOwnProperty( 'method' ) ? users['method'] : 'mobile'; // default method is 'mobile'
                                // let _origin = users.hasOwnProperty( 'origin' ) ? users['origin'] : null;

                                // if (
                                //   _method == 'mobile'
                                //   && _origin
                                //   && _origin != ''
                                //   && _origin.charAt(0) != '+'
                                // ) _origin = '+' + _origin;

                                // // verification mobile modal open
                                // mapp.modal.open('verify-mobile', { form: 'signup',  method: _method, origin: _origin } );
                                mapp.modal.open('common-message', {
                                    contents: {
                                        title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                        messages: [mappLanguages.getMessage('system.messages.duplicated_value_mobile', 'This number is already in use..')]
                                    }
                                });

                            }
                        } else {
                            // signup failed
                            throw new Error(responseData['message']);
                        }

                    } catch (err) {
                        console.error(err, response);
                        // formOutput.call( form, 'warn', err );
                    }
                }

                /* + 2024.07.16 facebook backcode
      OHCAPI.get_users( ajaxOptions, ajaxCallback ); // 모바일 인증 번호 요청
      */
                OHCAPI.get_users(ajaxOptions, ajaxCallback); // 모바일 인증 번호 요청

                /*
      let msg = [ mappLanguages.getMessage( 'system.messages.varify_tel_success', 'Mobile authentication has been completed.' ) ];

      mapp.modal.open('common-message', {
        contents: { title: mappLanguages.getMessage( 'system.title.noti', 'Notification' ), messages: msg }
      });

      input.dataset['verification'] = '1';
      */

            })
            .on('click', '#modal-success a.btn-continue', function (e) {
                e.preventDefault(); // all event cancel

                const toLink = this.href;

                const form = this.closest('form');
                const submitData = new FormData();

                const inputEmail = form.querySelector('input[name="email"]');
                const inputPassword = form.querySelector('input[name="password"]');
                if (inputEmail && inputPassword) {

                    submitData.append('email', inputEmail.value);
                    submitData.append('password', inputPassword.value);

                    /**
                     * Login(Signin) Type : with email
                     */

                    /* defined ajax options(attributes)
        */
                    const ajaxOptions = {
                        method: form.method,
                        data: submitData
                    };

                    /* defined ajax completed callback function
        */
                    const ajaxCallback = function (response) {

                        let responseData = null, data = null;

                        try {

                            const WPAPI = getWpApi(); // 'wpApi' object, customize-api.js
                            if (!WPAPI) throw new Error('Failed to load WordPress API.');

                            if (response) data = JSON.parse(response);
                            else throw new Error('Sign-in response is null data.');

                            if (!data.hasOwnProperty('success') || !data.hasOwnProperty('doc')) throw new Error('Data format error.');

                            if (data.success) {
                                const content = data.doc;

                                /// Session, user information
                                const session = content.hasOwnProperty('session') ? content.session : null;
                                const user = content.hasOwnProperty('user') ? content.user : null;

                                if (!session || session.valid !== true || !user) {
                                    /// Session, user data format error
                                    if (!user) throw new Error('User information not found.');
                                    else throw new Error('Session information not found.');
                                } else {

                                    /// defined function 'token' update
                                    const setToken = function (data) {

                                        const options = { // ajax options
                                            method: 'put',
                                            data: JSON.stringify(data)
                                        };

                                        function callback(response) { // ajax callback
                                            // response : JSON
                                            try {

                                                if (!response || !response.hasOwnProperty('success') || !response.success) throw new Error('Token session update failed.');
                                                else if (!response.success) throw new Error(response.data.message);

                                                onLogin(Object.assign({}, user, {token: response.data.token}));

                                            } catch (err) {
                                                console.error('Error: ', err);
                                                document.location.href = toLink; // 'token' update failed, link to login page
                                            }
                                        }

                                        OHCAPI.token(options, callback);

                                    };

                                    /// defined function 'user' login
                                    const onLogin = function (data) {
                                        const options = {data: JSON.stringify(data)}; // ajax options

                                        function callback(response) { // ajax callback
                                            // response : JSON
                                            try {
                                                if (!response || !response.hasOwnProperty('success') || !response.success) throw new Error('wp login failed.');
                                                else if (!response.success) throw new Error(response.data.message);

                                                if (typeof wp_ohc != 'undefined')
                                                    document.location.href = wp_ohc.home_url;
                                            } catch (err) {
                                                console.error('Error: ', err);
                                                document.location.href = toLink; // 'token' update failed, link to login page
                                            }
                                        }

                                        OHCAPI.login(options, callback);
                                    };

                                    /// start update 'token', 'user' login
                                    setToken(JSON.stringify({token: session.token, userAgent: session.userAgent}));

                                }

                            } else throw new Error(data.message); /// 실패 : 메시지 출력
                        } catch (err) {
                            console.error('Error:', err);
                            document.location.href = toLink; // 'token' update failed, link to login page
                        }

                    }

                    OHCAPI.signin(ajaxOptions, ajaxCallback);

                } else document.location.href = toLink;
            });

        /**
         * 컨텍트 폼 ( Contact-Form 7 )
         */
        /// 이벤트 바인드
        $('.wpcf7-form').on('change', 'input[type="file"]', function (e) {

            if (!e.target.files || !e.target.files[0]) return;

            // 폼 그룹(메인 영역)
            var fgroup = this.closest('.form-group');
            if (!fgroup) return;

            var output = fgroup.querySelector('input.file-input');
            if (output) output.value = e.target.files[0].name;

        });

        /// 파일 업로드 활성화
        $('.wpcf7-form').on('click', 'button.upload-file, input.file-input', function (e) {

            // 폼 그룹(메인 영역)
            var fgroup = this.closest('.form-group');
            if (!fgroup) return;

            var inputFile = fgroup.querySelector('.input-file');
            if (inputFile) inputFile.click();
        });

        /// 폼 닫기 버튼
        $('.wpcf7-form').on('click', 'button.toggler', function (e) {
            let container = this.closest('.reservation');

            if (container) {
                let t = container.querySelector('.btn-reserve');
                if (t) $(t).click();
            } else {
                container = this.closest('.contactform');
                if (container) {
                    container = container.closest('.page-start');
                    t = container ? container.querySelector('.bt-reserve') : null;
                    if (t) {
                        $(t).click();
                        $('html, body').animate({scrollTop: 0}, 'slow');

                        return;
                    }
                }

                container = this.closest('.contact-form-wrapper');
                if (container) {
                    t = container.querySelector('.btn-opend');
                    if (t) return $(t).click();
                }
            }
        });

    //     /**
    //      * 구글 reCAPTCHA와 Contact Form 7 연동
    //      */
    //     if (
    //         document.querySelectorAll('.wpcf7-form').length &&
    //         typeof wp_ohc !== 'undefined' &&
    //         wp_ohc && false
    //     ) {
    //         if (wp_ohc.hasOwnProperty('g') && wp_ohc.g.hasOwnProperty('recaptcha')) {
    //             const g_recaptcha = wp_ohc.g.recaptcha;
    //
    //             if (
    //                 g_recaptcha.hasOwnProperty('private_key') &&
    //                 g_recaptcha.hasOwnProperty('site_key')
    //             ) {
    //                 const site_key = g_recaptcha.site_key;
    //                 const emailBlacklist = ['romnik2012@code-gmail.com', 'stevescan@24hinbox.com'];
    //
    //                 // reCAPTCHA 스크립트 삽입
    //                 const scriptTag = document.createElement('script');
    //                 scriptTag.src = 'https://www.google.com/recaptcha/api.js?render=' + site_key;
    //                 scriptTag.async = true;
    //
    //                 scriptTag.onload = function () {
    //                     document.querySelectorAll('.wpcf7-form').forEach(function (form) {
    //                         // HTML 속성에 novalidate 추가하여 브라우저 기본 검증 비활성화
    //                         form.setAttribute('novalidate', '');
    //
    //                         // 이미 이벤트 리스너가 등록되었는지 확인
    //                         if (!form.dataset.recaptchaInitialized) {
    //                             form.dataset.recaptchaInitialized = true;
    //
    //                             // CF7 기본 제출을 비활성화
    //                             form.addEventListener('submit', function (e) {
    //                                 e.preventDefault(); // 기본 제출 차단
    //
    //                                 const emailInput = form.querySelector('input[name="your-email"]');
    //                                 if (emailInput && emailBlacklist.includes(emailInput.value)) {
    //                                     window.location.href = wp_ohc.home_url; // 메인 페이지로 리디렉션
    //                                     return;
    //                                 }
    //
    //                                 // reCAPTCHA 검증 수행
    //                                 grecaptcha.ready(function () {
    //                                     grecaptcha.execute(site_key, { action: 'submit' }).then(function (token) {
    //                                         let recaptchaInput = form.querySelector('input[name="g-recaptcha-response"]');
    //                                         if (!recaptchaInput) {
    //                                             recaptchaInput = document.createElement('input');
    //                                             recaptchaInput.setAttribute('type', 'hidden');
    //                                             recaptchaInput.setAttribute('name', 'g-recaptcha-response');
    //                                             form.appendChild(recaptchaInput);
    //                                         }
    //                                         recaptchaInput.value = token;
    //
    //                                         // Contact Form 7의 기본 AJAX 제출 트리거
    //                                         // 재전송을 방지하기 위해 이벤트 리스너를 한 번만 등록하도록 설정했습니다.
    //                                         form.dispatchEvent(new Event('wpcf7submit', { bubbles: true, cancelable: true }));
    //                                     });
    //                                 });
    //                             });
    //                         }
    //                     });
    //                 };
    //
    //                 const head = document.getElementsByTagName('head')[0];
    //                 head.appendChild(scriptTag);
    //             }
    //         }
    //     }
    });

    // App.init :: 공통 - 우커머스 폼 ( WooCommerce )
    App.prototype.contents.init.push(function () {

        /**
         * defined callback by 'after add to cart'
         */
        const callbackAddToCart = function (response) {
            // 디버그: 응답 로그 출력
            console.log('=== ADD TO CART RESPONSE ===');
            console.log(response);
            console.log('============================');

            let modal_title = null;
            let modal_messages = [];  // displaying modal message
            const messages = []; // messages

            if (
                response.hasOwnProperty('error')
                && response.error
                && response.product_url) {
                /**
                 * 상품 장바구니 담기 실패
                 */
                console.error('ADD TO CART FAILED - debug info:', response.debug);
                // 디버그를 위해 alert로 표시
                if (response.debug) {
                    alert('Cart Error Debug:\n' + JSON.stringify(response.debug, null, 2).substring(0, 500));
                }
                modal_title = mappLanguages.getMessage('system.title.wc_cart_faila', 'Add to cart success!');

                modal_messages.push(mappLanguages.getMessage(
                    'system.messages.wc_add_to_cart_fail',
                    'The product cannot be added to the shopping cart.'
                ));

            } else {
                /**
                 * 상품 장바구니 담기 성공
                 */
                console.log('SUCCESS BRANCH - response.success:', response.success);
                modal_title = mappLanguages.getMessage('system.title.wc_cart_success', 'Add to cart success!');

                // fragments가 있거나 success: true인 경우 성공 처리
                if (response.hasOwnProperty('fragments') || response.success === true) {
                    console.log('ADDING TO MODAL_MESSAGES');
                    modal_messages.push(mappLanguages.getMessage(
                        'system.messages.wc_add_to_cart_success',
                        'Added to cart.'
                    ));
                }

            }

            console.log('modal_messages:', modal_messages, 'length:', modal_messages.length);
            if (!modal_messages || !modal_messages.length) {
                console.log('EARLY RETURN - no modal messages');
                return;
            }
            console.log('PROCEEDING TO REDIRECT');

            /**
             * 상품 장바구니 담기 성공 또는 실패 결과 표시 (팝업)
             */
                // *** 팝업 추가 부분
                // set redirection url
            let path = '';
            if (typeof wp_ohc !== 'undefined') {
                const lang = wp_ohc.languages;
                if (lang.origianl !== lang.current) path = '/' + lang.current;
            }
            // path += '/cart'; // path 'cart'
            path += '/checkout'; // path 'cart'

            document.location.href = wp_ohc.home_url + path; // changed url direct

            // mapp.modal.open('confirm-message--noless', {
            //   name: 'add_to_cart',
            //   contents: {
            //     title: modal_title,
            //     messages: modal_messages
            //   },
            //   redirect_url: wp_ohc.home_url + path,
            //   labels: {
            //     confirm: mappLanguages.getMessage( 'system.messages.to_cart', 'Move to cart' ),
            //     cancel: mappLanguages.getMessage( 'system.messages.to_shop', 'Continue shopping' )
            //   }
            // });

            // OHCAPI.get_cart_contents_count(); // get cart copntents count
        }

        ////
        /**
         * defined callback by checked logged in
         */
        const checkLoggedIn = function () {

            let result = true; // is_logged_in flag

            if (typeof wp_ohc != 'undefined') {

                if (wp_ohc.hasOwnProperty('is_loggedin'))
                    result = wp_ohc.is_loggedin == "1" ? true : false;

                if (result) return result;

                /* open modal
        */
                const txts = { /// title & message
                    title: mappLanguages.getMessage('system.title.wc_cart_fail_signin', 'Sign in Request'),
                    messages: [
                        mappLanguages.getMessage('system.messages.wc_add_to_cart_fail_signin', 'This service requires Sign in. Would you like to Sign in?')
                    ]
                };

                let path = '';
                const lang = wp_ohc.languages;
                if (lang.origianl !== lang.current) path = '/' + lang.current;
                path += '/sign-in'; // path 'cart'

                mapp.modal.open('confirm-message--noless', {
                    contents: {
                        title: txts.title,
                        messages: txts.messages,
                    },
                    redirect_url: wp_ohc.home_url + path,
                    labels: {
                        confirm: mappLanguages.getMessage('system.messages.confirm_ok', 'Confirm'),
                        cancel: mappLanguages.getMessage('system.messages.confirm_cancel', 'Cancel')
                    }
                });

            }


            return result;
        };


        /**
         * 우커머스 폼 : 기본 상품
         */
        $('.form-simple_product')
            .on('click', '.cart-add a.decr, .cart-add a.incr', function (e) {
                e.preventDefault();

                const target = e.target;
                const wrap = target.closest('.cart-add');
                const inputQuantity = wrap ? wrap.querySelector('input[name="quantity"]') : null;
                const inputQuantityDelegate = wrap ? wrap.querySelector('input.quantity-delegate') : null;
                if (!inputQuantity) return;

                const qmin = inputQuantity.min ? parseInt(inputQuantity.min) : 1;
                const qmax = inputQuantity.max ? parseInt(inputQuantity.max) : 50;

                let q = inputQuantity.value ? parseInt(inputQuantity.value) : qmin;

                if (target.classList.contains('decr')) {
                    q -= 1;
                    if (q < qmin) q = qmin;
                } else {
                    q += 1;
                    if (q > qmax) q = qmax;
                }

                inputQuantity.value = q; // update quantity
                if (inputQuantityDelegate) inputQuantityDelegate.value = q;
            })
            .on('change', '.cart-add input.del-quantity', function (e) {
            })
            .on('submit', function (e) {
                /** quick buy button -> passed cart
                 */

                // const form = this.closest('form');
                // if ( ! form ) return;

                // const formData = {
                //   action: "ohctheme_woocommerce_add_to_cart",
                //   product_id: null,
                //   quantity: 1,
                // }

                // // set formData : variation_id, product_id, quantity
                // for( const name of [ 'product_id', 'quantity'] ) {
                //   const input = form.querySelector( 'input[name="' + name + '"]' );
                //   if ( ! input ) continue;
                //   else formData[ name ] = input.value ? parseInt( input.value ) : null;
                // }

                // OHCAPI.add_to_cart( { data: formData }, callbackAddToCart ); // customize-api.js :: OHCAPI
            });

        /**
         * 우커머스 폼 : 옵션 상품 (variations option)
         *   - 이벤트 바인드 ( bind events in form )
         */
        $('.form-variations').on('change', 'select[data-attribute_name]', function (e) {

            const target = e.target;
            const form = target.closest('form');
            if (!form) return;

            /**
             * product variations dataset (string > json)
             */
            let variations = null;
            if (
                form.dataset['product_variations'] !== undefined
                && form.dataset['product_variations'] != ''
            ) {
                // string to object(json array)
                variations = JSON.parse(form.dataset['product_variations']);
                if (typeof variations.length == 'undefined')
                    variations = [variations];
            }

            if (target.dataset['variation'] && target.dataset['variation'] == '1') {
                /**
                 * product option: variation (required)
                 */
                const selectedOptions = Array.from(form.querySelectorAll('*[data-attribute_name][data-variation="1"]')).map(function (input) {
                    return {id: input.id, name: input.name, value: input.value};
                }); // current selected variation input element key & value

                let selectedVariation = null; // selected variation

                if (variations) {

                    for (const vars of variations) {

                        let checked = false;

                        if (vars.hasOwnProperty('attributes')) {
                            const _attributes = vars.attributes;
                            for (const option of selectedOptions) { // compare option value

                                if (
                                    !_attributes.hasOwnProperty(option.name)
                                    || (_attributes.hasOwnProperty(option.name) && _attributes[option.name] != "" && _attributes[option.name] != option.value)
                                ) {
                                    checked = false;
                                    break;
                                } else checked = true;
                            }
                        }

                        if (checked) selectedVariation = vars;

                    } // end for variations

                }

                /**
                 * set hidden input 'variation_id'
                 * & 'add_to_cart' button disabled toggle
                 */
                let variation_id = null;
                if (selectedVariation)
                    variation_id = selectedVariation.variation_id;

                let input_variation_id = form.querySelector('input[name="variation_id"]');
                if (input_variation_id)
                    input_variation_id.value = variation_id ? String(variation_id) : '';

                // submit button disabled toggled
                const btnSubmit = form.querySelector('button[type="submit"]');
                if (btnSubmit) {

                    const toggledClasses = ['disabled', 'wc-variation-selection-needed'];

                    if (variation_id) {
                        for (let value of toggledClasses) {
                            if ($(btnSubmit).hasClass(value)) $(btnSubmit).removeClass(value);
                        }

                        btnSubmit.disabled = false;
                    } else {
                        for (let value of toggledClasses) {
                            if (!$(btnSubmit).hasClass(value)) $(btnSubmit).addClass(value);
                        }

                        btnSubmit.disabled = true;
                    }

                }

            } // variation option selected (changed)

            // e.preventDefault(); // cancel events
            e.stopPropagation(); // stop event bubbling
        })
            .on('click', 'a.handler[data-for]', function (e) { // 속성(옵션) 핸들러 (a)

                e.preventDefault(); // cancel <a> original event

                const target = e.target;
                const form = target.closest('form');

                // target for original attribute
                let target_for = target.dataset['for']; // attribute full name
                const targetOriginal = target_for ? form.querySelector('#' + target_for) : null; // attribute
                if (!targetOriginal) return;

                // set target value
                let target_value = null;

                target_value = target.dataset['slug']; // set current handler value
                target_value = typeof target_value == 'undefined' ? '' : target_value;

                $(targetOriginal).val(target_value).change(); // attribute input(select) set value and changed event call.

                /// toggled active status
                const __ACTIVED = 'actived';
                if (!$(target).hasClass(__ACTIVED)) {

                    /// before selected target, actived -> deactived
                    const handlerWrap = target.closest('.handlers');
                    if (handlerWrap) {
                        const targetOld = handlerWrap.querySelector('.handler.' + __ACTIVED);
                        if (targetOld) {
                            $(targetOld)
                                .removeClass('bt_blue') // button colorset
                                .addClass('bt_dark__gray') // button colorset
                                .removeClass(__ACTIVED);
                        }
                    }

                    /// current selected target, deactived -> actived
                    $(target)
                        .removeClass('bt_dark__gray') // button colorset
                        .addClass('bt_blue') // button colorset
                        .addClass(__ACTIVED);
                }

            })
            .on('change', 'input.handler[data-for]:not(.input-datetimepicker, .datetimepicker)', function (e) { // 속성(옵션) 핸들러

                const target = e.target;
                const targetType = typeof target.type != 'undefined' ? target.type : null;
                const form = target.closest('form');

                // target for original attribute
                let target_for = target.dataset['for']; // attribute full name
                const targetOriginal = target_for ? form.querySelector('#' + target_for) : null; // attribute
                if (!targetType || !targetOriginal) return;

                let target_value = null;
                target_value = typeof target.value !== 'undefined' ? target.value : null;

                if (target_value === null) return;
                else $(targetOriginal).val(target_value).change(); // attribute input(select) set value and changed event call.
            })
            .on('submit', function (e) {
                e.preventDefault(); // canceled submit

                /**
                 * + 2024.06.11 not logged-in, go to sign-in page.
                 */
                if (checkLoggedIn() === false) return e.stopPropagation();

                const form = this.closest('form');
                if (!form) return;

                /**
                 * Created manually formData ( JSON object )
                 */
                const formData = {
                    action: "ohctheme_woocommerce_add_to_cart",
                    product_id: null,
                    variation_id: null,
                    quantity: 1,
                    // variations: {},
                    // options: {}
                };

                // set formData : variation_id, product_id, quantity
                for (const name of ['product_id', 'variation_id', 'quantity']) {
                    const input = form.querySelector('input[name="' + name + '"]');
                    if (!input) continue;
                    else formData[name] = input.value ? parseInt(input.value) : null;
                }

                /**
                 * checked invailed value(attribute) from <form />
                 *   - WC exception handling
                 */
                const formVariations = Array.from(form.querySelectorAll('.attribute.type-variation[data-attribute_name]'));


                if (
                    formVariations
                    && formVariations.hasOwnProperty('length')
                ) {
                    /// *** \
                    for (const input of formVariations) {

                        if (typeof input.value == 'undefined') continue;


                        if (!input.value || input.value == '') {
                            console.log('Empty variation found:', input.id, input.dataset.attributeName);

                            mapp.modal.open('common-message', {
                                contents: {
                                    title: mappLanguages.getMessage('system.title.noti', 'Notification'),
                                    messages: [mappLanguages.getMessage('system.messages.wc_add_to_cart_fail_invalid_option', 'There are product options that have not been selected.')]
                                }
                            });

                            return;
                        }

                    } /// end for
                }

                // set formData : variation attribute
                Array.from(form.querySelectorAll('.attribute.type-variation[data-attribute_name]')).forEach(function (attribute) {
                    let attribute_name = attribute.dataset['attribute_name'] ? attribute.dataset['attribute_name'] : attribute.getAttribute('name');

                    let attribute_value = attribute.value;

                    if (!formData.hasOwnProperty('variations')) formData.variations = {};
                    formData.variations[attribute_name] = attribute_value;
                });

                // set formData : optional attributes
                Array.from(form.querySelectorAll('.attribute.type-attribute[data-attribute_name]')).forEach(function (attribute) {
                    let attribute_name = attribute.dataset['attribute_name'] ? attribute.dataset['attribute_name'] : attribute.getAttribute('name');

                    let attribute_value = attribute.value;

                    if (!formData.hasOwnProperty('options')) formData.options = {};
                    formData.options[attribute_name] = attribute_value;
                });

                OHCAPI.add_to_cart({data: formData}, callbackAddToCart); // customize-api.js :: OHCAPI

                // $.ajax({
                //   type: 'POST',
                //   url: wc_add_to_cart_params.ajax_url,
                //   // enctype: 'multipart/form-data',
                //   data: formData,
                //   // processData: false,
                //   // contentType: false,
                //   beforeSend: function (response) {
                //     // console.log(response);
                //     // $thisbutton.removeClass('added').addClass('loading');
                //   },
                //   complete: function (response) {
                //     // console.log(response);
                //     // $thisbutton.addClass('added').removeClass('loading');
                //   },
                //   success: function (response) {
                //     console.log(response);

                //     let modal_title = null;
                //     let modal_messages = [];  // displaying modal message
                //     const messages = []; // messages

                //     if (
                //       response.hasOwnProperty('error')
                //       && response.error
                //       && response.product_url ) {
                //       /**
                //        * 상품 장바구니 담기 실패
                //        */
                //       modal_title = mappLanguages.getMessage( 'system.title.wc_cart_faila', 'Add to cart success!' );

                //       modal_messages.push( mappLanguages.getMessage(
                //         'system.messages.wc_add_to_cart_fail',
                //         'The product cannot be added to the shopping cart.'
                //       ) );

                //     }
                //     else {
                //       /**
                //        * 상품 장바구니 담기 성공
                //        */
                //       modal_title = mappLanguages.getMessage( 'system.title.wc_cart_success', 'Add to cart success!' );

                //       if ( response.hasOwnProperty('fragments') ) {
                //         modal_messages.push( mappLanguages.getMessage(
                //           'system.messages.wc_add_to_cart_success',
                //           'Added to cart.'
                //         ) );
                //       }

                //     }

                //     if ( ! modal_messages || ! modal_messages.length ) return;

                //     /**
                //      * 상품 장바구니 담기 성공 또는 실패 결과 표시 (메시지)
                //      */
                //     // const __CLASS_SINGLE_ADD_TO_CART = 'single_add_to_cart'; // prefix classes

                //     // const buttonAddToCart = form.querySelector(
                //     //   '.' + __CLASS_SINGLE_ADD_TO_CART + '_button'
                //     // );

                //     // if ( buttonAddToCart ) {
                //     //   /**
                //     //    * create notice wrapper(div), contents
                //     //    */
                //     //   const __CLASS_WRAP = __CLASS_SINGLE_ADD_TO_CART + '_screen';

                //     //   let html = '';
                //     //   let wrap = form.querySelector( '.' + __CLASS_WRAP );

                //     //   if ( ! wrap ) { // create notice wrap
                //     //     wrap = document.createElement('div');
                //     //     wrap.classList = __CLASS_SINGLE_ADD_TO_CART + '_screen';

                //     //     form.appendChild( wrap ); // - append element '*_screen' wrapper
                //     //     wrap = form.querySelector( '.' + __CLASS_WRAP );
                //     //   }
                //     //   wrap.innerHTML = wrap;

                //     //   for( const msg of modal_messages ) {
                //     //     html += '<p class="text-center">' + msg + '</p>'; // add html
                //     //   }
                //     //   wrap.innerHTML = html;

                //     // }

                //     /**
                //      * 상품 장바구니 담기 성공 또는 실패 결과 표시 (팝업)
                //      */
                //     // *** 팝업 추가 부분
                //     // set redirection url
                //     let path = '';
                //     if ( typeof wp_ohc !== 'undefined' ) {
                //       const lang = wp_ohc.languages;
                //       if ( lang.origianl !== lang.current ) path = '/' + lang.current;
                //     }
                //     path += '/cart'; // path 'cart'

                //     mapp.modal.open('confirm-message--noless', {
                //       contents: {
                //         title: modal_title,
                //         messages: modal_messages
                //       },
                //       redirect_url: wp_ohc.home_url + path,
                //       labels: {
                //         confirm: mappLanguages.getMessage( 'system.messages.to_cart', 'Move to cart' ),
                //         cancel: mappLanguages.getMessage( 'system.messages.to_shop', 'Continue shopping' )
                //       }
                //     });

                //   },
                // });

            });

        /**
         * 우커머스 폼 : 옵션 상품 (variations option)
         *   - 폼 옵션 초기화 ( init form variation options ), 속성 별 추가 스크립트 실행
         *   - 옵션 : 예약 (일자) ( pa_schedule_date )
         */
        const attributes = [
            {tagName: 'select', id: 'pa_mtt'}, //  - 옵션 : 진료유형 ( pa_mtt )
            {tagName: 'select', id: 'pa_schedule_date'}, //  - 옵션 : 예약 (일자) ( pa_schedule_date )
            {tagName: 'select', id: 'pa_schedule_time'} //  - 옵션 : 예약 (일자) ( pa_schedule_date )
        ];

        for (const attr of attributes) {

            const attr_tagName = attr['tagName'];
            const attr_id = attr['id'];

            const self = document.getElementById(attr_id); // self is target (event target, self element)
            if (!self) continue;

            if (attr_tagName == 'select') {

                /**
                 * attirbute element : <select> ...
                 *   - append prefix 'attribute_'
                 */
                let
                    onReset =
                        onChange = null;

                if (attr_id == 'pa_mtt') {

                    // defined 'onReset' function
                    onReset = function (self) {

                        // self == target
                        const wrap = self.closest('.row[data-attribute_name="' + self.id + '"]');
                        const handlerWrap = wrap ? wrap.querySelector('.variation-handler') : null; // handler wrapper
                        if (!handlerWrap) return;

                        const hs = handlerWrap.querySelectorAll('.handler');
                        if (hs.length) $(hs[0]).click();
                    }; // init & reset
                } else if (attr_id == 'pa_schedule_date') {

                    /**
                     * Select reservation date. (HIS)
                     * Update time value when date changes.
                     */
                    onReset = function (self) {

                        // self == target (product variation)
                        const wrap = self.closest('.row[data-attribute_name="' + self.id + '"]');
                        const handlerWrap = wrap ? wrap.querySelector('.variation-handler') : null; // handler wrapper
                        if (!handlerWrap) return;

                        const handlers = handlerWrap.querySelectorAll('.handler'); /// handler
                        if (
                            !handlers.length
                            || (handlers.length && handlers[0].tagName.toLowerCase() !== 'input')
                        ) return;

                        /**
                         * setup handlers
                         * - handlers[0].classList.contains('input-datetimepicker')
                         * - handlers[0].classList.contains('datetimepicker')
                         */
                        const input = handlers[0];
                        const form = input.closest('form'); // get form

                        if (
                            input.classList.contains('input-datetimepicker')
                            || input.classList.contains('datetimepicker')
                        ) {

                            // data-hospital-code
                            // data-department-id
                            // data-doctor-id

                            /// create datepicker options
                            let options = {
                                autoApply: true,
                                singleDatePicker: true,
                                timePicker: false,
                                locale: {format: 'DD/MM/YYYY'},
                                _toDate: function (date) {
                                    /// YYYYMMDD to DD/MM/YYYY
                                    if (!date) return '';

                                    let result = [];
                                    result.push(date.substring(0, 4)); // year
                                    result.push(date.substring(4, 6)); // month
                                    result.push(date.substring(6, 8)); // day

                                    result.reverse(); // YYYY, MM, DD > DD, MM, YYYY reverse

                                    return result.join('/');
                                }
                                // isInvalidDate: function ( date ) {}
                            };

                            if (options.hasOwnProperty('locale')) {

                                let uo = mapp.dateRangePicker.initOption("locale"); // updated optionn
                                if (!uo) uo = {};
                                let mo = Object.assign({}, options.locale, uo); // merge options
                                options.locale = mo;

                                uo = mo = null;
                            } // updated option.locale

                            for (const key of ['dateMin', 'dateMax']) {

                                if (!input.dataset.hasOwnProperty(key)) continue;

                                /// date - YYYYMMDD > DD/MM/YYYY
                                let date = options._toDate(input.dataset[key]);
                                if (!date || date == '') continue;
                                else if (key == 'dateMin') {
                                    options.minDate = date;
                                    self.value = input.dataset[key];
                                } else options.maxDate = date;
                            }

                            if (form.dataset.hasOwnProperty('doctorId')) {
                                /**
                                 * has doctor Id,
                                 * get doctor's schedule from HIS...
                                 */

                                    // $.get('https://dev.ohc.global/wp-content/themes/ohctheme/api/higen_getAppointmentDate.php?departmentCode=101090&doctorId=0064&hospitalCode=0001&&month=05&year=2024&endDate=20240801&startDate=20240501', function(data) {
                                    //   //   // 성공적으로 데이터를 받아온 경우 실행될 콜백 함수
                                    //   //   console.log(data);
                                    //   });

                                const hpCode = form.dataset['hospitalCode'];
                                const docId = form.dataset['doctorId'];
                                const deptId = form.dataset['departmentId'];
                                const apiType = form.dataset['apiType'];

                                let path = 'api/higen_getAppointmentDate.php'; // path

                                $.get(
                                    wp_ohc.theme_uri
                                    + '/' + path
                                    + '?hospitalCode=' + hpCode
                                    + '&doctorId=' + docId
                                    + '&departmentCode=' + deptId
                                    + '&startDate=' + input.dataset['dateMin']
                                    + '&endDate=' + input.dataset['dateMax'],
                                    +'&type=' + apiType || typeof apiType != 'undefined' ? apiType : '',
                                    function (response) {

                                        try {
                                            const data = typeof response == 'string' ? JSON.parse(response) : response;

                                            if (!data.hasOwnProperty('success')) throw new Error('invalid data format error.');

                                            if (!data['success']) throw new Error('invalid data.');

                                            // if (
                                            //   ! data.hasOwnProperty('data')
                                            //   || ! data['data']
                                            //   || ! data['data'].length
                                            // ) return;

                                            if (data.hasOwnProperty('data') && data['data'].hasOwnProperty('length')) {
                                                // append $.options
                                                // array mapping, YYYYMMDD to DD/MM/YYYY
                                                const effDates = data['data'].map(function (date) {
                                                    return options._toDate(date);
                                                }); // effective date.

                                                // defined invalid date function
                                                options.isInvalidDate = function (date) {
                                                    // var disabledDates = ["24/05/2024", "05/05/2024"];
                                                    return effDates.indexOf(date.format('DD/MM/YYYY')) == -1;
                                                };

                                                // 첫 번째 유효한 날짜로 초기값 설정
                                                if (data['data'].length > 0) {
                                                    const firstValidDate = data['data'][0]; // YYYYMMDD
                                                    options.startDate = options._toDate(firstValidDate); // DD/MM/YYYY
                                                    input.value = options._toDate(firstValidDate);
                                                    input.dataset['value'] = firstValidDate;
                                                }
                                            }

                                            $(input)
                                                .daterangepicker(options)
                                                .on('showCalendar.daterangepicker hide.daterangepicker apply.daterangepicker', function (ev, picker) {
                                                    /* event listener : close or apply (changed) */
                                                    const target = ev.target;
                                                    let value = target.value; // DD/MM/YYYY

                                                    // YYYYMMDD 형식으로 날짜 생성
                                                    const date = picker.startDate.format('YYYYMMDD');
                                                    console.log('생성된 날짜 값:', date);

                                                    target.dataset['value'] = date;

                                                    /**
                                                     * changed to product attribute! (variation)
                                                     */
                                                    if (!target.dataset.hasOwnProperty('for')) return;

                                                    const form = target.closest('form');
                                                    const targetOriginal = form.querySelector('#' + target.dataset['for']);
                                                    if (!targetOriginal) return;

                                                // 값 설정 및 이벤트 트리거
                                                console.log('Setting date value:', date, 'to element:', targetOriginal);
                                                console.log('기존 select 옵션들:', Array.from(targetOriginal.options).map(opt => ({value: opt.value, text: opt.text})));
                                                
                                                // 날짜 형식 변환: YYYYMMDD -> dd-mm-yyyy
                                                // date = "20251119" -> "19-11-2025"
                                                let convertedDate = date;
                                                if (date && date.length === 8) {
                                                    const year = date.substring(0, 4);
                                                    const month = date.substring(4, 6);
                                                    const day = date.substring(6, 8);
                                                    convertedDate = day + '-' + month + '-' + year;
                                                }
                                                console.log('Converted date format:', date, '->', convertedDate);
                                                
                                                // 값 설정 (변환된 형식 사용)
                                                targetOriginal.value = convertedDate;
                                                
                                                // 이벤트 발생
                                                $(targetOriginal).trigger('change');
                                                
                                                // 디버깅: 값이 제대로 설정되었는지 확인
                                                console.log('Value after setting:', targetOriginal.value);
                                                console.log('Selected option:', targetOriginal.options[targetOriginal.selectedIndex]?.text);
                                                })
                                                .on('change', function (ev) {
                                                    /// *** get time by date
                                                    if (!this.value || this.value === '') return;

                                                    let cval = this.value.trim();
                                                    let cvalArr = cval.split('/');
                                                    cvalArr.reverse(); /// [0] YYYY, [1] MM [2] DD

                                                    /// get 'Time' product attribute.
                                                    const handlerAttrName = 'pa_schedule_time';

                                                    const form = this.closest('form');
                                                    const timeHandler = form ? form.querySelector('.handler-for-' + handlerAttrName) : null;
                                                    const timeTemplate = form ? form.querySelector('template[data-name="' + handlerAttrName + '"]') : null

                                                    if (!timeHandler || !timeTemplate) return;


                                                    $.get(
                                                        wp_ohc.theme_uri
                                                        + '/api/higen_getAppointmentTime.php'
                                                        + '?hospitalCode=' + hpCode
                                                        + '&doctorId=' + docId
                                                        + '&departmentCode=' + deptId
                                                        + '&year=' + cvalArr[0]
                                                        + '&month=' + cvalArr[1]
                                                        + '&date=' + cvalArr[2],
                                                        function (response) {

                                                            console.log(response);

                                                            try {
                                                                const data = typeof response == 'string' ? JSON.parse(response) : response;

                                                                if (!data.hasOwnProperty('success')) throw new Error('invalid data format error.');

                                                                if (!data['success']) throw new Error('invalid data.');

                                                                // if (
                                                                //   ! data.hasOwnProperty('data')
                                                                //   || ! data['data']
                                                                //   || ! data['data'].length
                                                                // ) return;

                                                                let isOrigin = data.hasOwnProperty('origin') ? data['origin'] : 0; /// default false

                                                                if (
                                                                    data.hasOwnProperty('data')
                                                                    && data['data'].hasOwnProperty('times')
                                                                    && data['data']['times'].hasOwnProperty('length')
                                                                    && data['data']['times'].length
                                                                ) {

                                                                // 원본 select 요소 찾기
                                                                const timeOriginalSelect = timeHandler.dataset.hasOwnProperty('for') 
                                                                    ? form.querySelector('#' + timeHandler.dataset['for']) 
                                                                    : null;
                                                                
                                                                // 원본 select의 옵션 형식 확인 (언어 코드가 붙어있는지)
                                                                let langSuffix = '';
                                                                if (timeOriginalSelect && timeOriginalSelect.options.length > 0) {
                                                                    const firstOption = timeOriginalSelect.options[0];
                                                                    if (firstOption.value && firstOption.value.includes('-')) {
                                                                        // 예: "0800-kk-kz" -> "-kk-kz" 추출
                                                                        const parts = firstOption.value.split('-');
                                                                        if (parts.length > 1) {
                                                                            langSuffix = '-' + parts.slice(1).join('-');
                                                                            console.log('Detected language suffix in original select:', langSuffix);
                                                                        }
                                                                    }
                                                                }

                                                                let tempOptions = '';

                                                                for (const val of data['data']['times']) {

                                                                    let label = [];
                                                                    label.push(val.substring(0, 2));
                                                                    label.push(val.substring(2, 4));

                                                                    // 순수 시간값만 사용 (언어코드 추가하지 않음)
                                                                    const optionValue = val;
                                                                    tempOptions += '<option value="' + optionValue + '">' + label.join(':') + '</option>';
                                                                }

                                                                timeTemplate.innerHTML = '';
                                                                timeTemplate.innerHTML = tempOptions;

                                                                console.log('Time options created:', data['data']['times']);
                                                                console.log('Time template innerHTML:', timeTemplate.innerHTML);
                                                                console.log('Language suffix applied:', langSuffix);

                                                                // timeHandler.value = ''; // reset value
                                                                $(timeHandler).val('').change();
                                                                } /// create time handler template options
                                                            } catch (err) {
                                                                console.error(err, response);
                                                            }
                                                        }
                                                    );


                                                })
                                                .change();

                                            // daterangepicker 초기화 후 첫 번째 유효한 날짜로 select 값 설정
                                            if (data.hasOwnProperty('data') && data['data'].length > 0) {
                                                const firstValidDate = data['data'][0]; // YYYYMMDD
                                                const targetSelect = form.querySelector('#' + input.dataset['for']);
                                                if (targetSelect) {
                                                    // YYYYMMDD -> dd-mm-yyyy 변환
                                                    const year = firstValidDate.substring(0, 4);
                                                    const month = firstValidDate.substring(4, 6);
                                                    const day = firstValidDate.substring(6, 8);
                                                    const convertedDate = day + '-' + month + '-' + year;

                                                    console.log('DEBUG-song: Initial date setting');
                                                    console.log('DEBUG-song: firstValidDate:', firstValidDate);
                                                    console.log('DEBUG-song: convertedDate:', convertedDate);

                                                    // select 옵션에서 해당 날짜 찾기
                                                    let found = false;
                                                    for (let i = 0; i < targetSelect.options.length; i++) {
                                                        if (targetSelect.options[i].value === convertedDate) {
                                                            targetSelect.selectedIndex = i;
                                                            found = true;
                                                            console.log('DEBUG-song: Found matching option at index:', i);
                                                            break;
                                                        }
                                                    }

                                                    // 찾지 못하면 새 옵션 추가
                                                    if (!found) {
                                                        console.log('DEBUG-song: Option not found, adding new option');
                                                        const newOption = new Option(day + '/' + month + '/' + year, convertedDate, true, true);
                                                        targetSelect.add(newOption, 1); // 첫 번째 위치(Choose an option 다음)에 추가
                                                    }

                                                    console.log('DEBUG-song: After setting - targetSelect.value:', targetSelect.value);
                                                    console.log('DEBUG-song: selectedIndex:', targetSelect.selectedIndex);

                                                    $(targetSelect).trigger('change');
                                                }
                                            }

                                        } catch (err) {
                                            console.error(err, response);
                                        }
                                    }
                                ); // $.get date by doctors

                            }

                            /**
                             * input + <a> tag event bind
                             */
                            let linker = input.nextElementSibling;
                            // const linker = input.parentNode.querySelector('a');
                            if (linker && typeof linker.tagName != 'undefined') {

                                if (linker.tagName.toLowerCase() == 'br')
                                    linker = linker.nextElementSibling;

                            }

                            if (
                                linker
                                && typeof linker.tagName != 'undefined'
                                && linker.tagName.toLowerCase() == 'a'
                            ) {

                                $(linker).off('click').on('click', function (e) {

                                    e.preventDefault(); /// cancel original ewvent !
                                    e.stopPropagation(); /// stop event bubbling !

                                    // const input = this.previousElementSibling;
                                    const input = this.parentNode.querySelector('input.input-datetimepicker');
                                    if (input) input.focus();

                                });
                            }

                        } // input-datetimepicker
                        else return;
                    }; // init & reset
                } else if (attr_id == 'pa_schedule_time') {
                    /**
                     * Select reservation date. (HIS)
                     * Update time value when date changes.
                     */
                    onReset = function (self) {

                        // self == target (product variation)
                        const wrap = self.closest('.row[data-attribute_name="' + self.id + '"]');
                        const handlerWrap = wrap ? wrap.querySelector('.variation-handler') : null; // handler wrapper
                        if (!handlerWrap) return;

                        const handlers = handlerWrap.querySelectorAll('.handler'); /// handler
                        if (
                            !handlers.length
                            || (handlers.length && handlers[0].tagName.toLowerCase() !== 'select')
                        ) return;

                        /* get copy select options (template)
            */
                        const target = handlers[0];
                        const optionTemplate = target.parentNode.querySelector('template[data-name="' + self.id + '"]');
                        if (optionTemplate) { // compy template
                            target.innerHTML = '';
                            target.appendChild(optionTemplate.content.cloneNode(true));
                        }

                        // self.value = '0000'; // default values - 빈 값으로 초기화
                        console.log('pa_schedule_time initialized. Original select options:', Array.from(self.options).map(opt => ({value: opt.value, text: opt.text})));
                        self.value = ''; // 빈 값으로 초기화하여 사용자가 선택하도록 함

                        $(target)
                            .off('change')
                            .on('change', function (e) {

                                /// defined and get dataset !
                                const __DATA_FOR = this.dataset.hasOwnProperty('for') ? this.dataset['for'] : null;

                                let oval = this.dataset.hasOwnProperty('value') ? this.dataset['value'] : '0000'; /// not defined data-value, is "0000"

                                let cval = this.value; // current value (selected)

                                if (!cval || cval == '') {
                                    /// called from other event ...
                                    /// value is <empty string>
                                    cval = oval;

                                    /// update <option> items from <select>
                                    const temp = this.parentNode.querySelector('template[data-name' + (__DATA_FOR ? '="' + __DATA_FOR + '"' : '') + ']');
                                    // const temp = this.previousElementSibling; // get template !

                                    if (temp) {
                                        this.innerHTML = '';
                                        this.appendChild(temp.content.cloneNode(true));

                                        const existsed = Array.from(this.options).some(function (option) {
                                            return option.value === cval;
                                        });

                                        if (existsed) this.value = cval;
                                        cval = this.value; // reset value

                                    } // update <option> items from <select>

                                }

                                /// selected value ...
                                /// updated dataset 'value'
                                this.dataset['value'] =
                                    oval = cval;

                                /// Update original product attribute (variation, option)
                                if (__DATA_FOR) {
                                    const form = this.closest('form');

                                    const oElemId = __DATA_FOR;
                                    const oElem = form ? form.querySelector('#' + oElemId) : null;

                                    if (oElem) {
                                        console.log('Setting time value:', cval, 'to element:', oElem);
                                        console.log('Current oElem value:', oElem.value);
                                        console.log('Original select options:', Array.from(oElem.options).map(opt => ({value: opt.value, text: opt.text})));
                                        
                                        // 시간 형식 변환 시도: 0800 형식이 select에 없으면 언어 코드 확인
                                        let valueToSet = cval;
                                        const optionExists = Array.from(oElem.options).some(opt => opt.value === cval);
                                        
                                        if (!optionExists) {
                                            // 시간 값에 언어 코드가 붙어있는지 확인 (예: 0800-kk-kz)
                                            const optionWithLang = Array.from(oElem.options).find(opt => opt.value.startsWith(cval + '-'));
                                            if (optionWithLang) {
                                                valueToSet = optionWithLang.value;
                                                console.log('Using value with language code:', valueToSet);
                                            } else {
                                                console.warn('Could not find matching option for time value:', cval);
                                            }
                                        }
                                        
                                        // 값이 비어있지 않고 옵션에 존재하는 경우에만 설정
                                        if (valueToSet && valueToSet !== '') {
                                            $(oElem).val(valueToSet).trigger('change');
                                            
                                            console.log('Value after setting:', oElem.value);
                                            console.log('Selected option:', oElem.options[oElem.selectedIndex]?.text);
                                            
                                            // 값이 제대로 설정되었는지 최종 확인
                                            if (!oElem.value || oElem.value === '') {
                                                console.error('Failed to set time value. oElem still has empty value after setting:', valueToSet);
                                            }
                                        } else {
                                            console.error('Cannot set empty time value');
                                        }
                                        
                                        return; /// exit callback
                                    }
                                }

                                e.preventDefault(); // cancel events
                                e.stopPropagation(); // stop event bubbling

                            });

                    }; // init & reset
                }

                // if defined attribute element 'changed callback' functions
                if (onChange) {
                    $('.form-variations')
                        .on('change', '#' + attr_id, onChange); // event bind: 'change'

                    $('#' + attr_id).change();
                }


                // if defined attribute element 'reset' or 'init' functions
                if (onReset) onReset(self);
            }
        } // attributes

    });

    // App.init :: 공통 - 테이블 프레스 (table-press)
    App.prototype.contents.init.push(function () {
        var tables = document.querySelectorAll('.tablepress');

        tables.forEach(function (table) {
            var tablewrap = document.createElement('div');
            tablewrap.classList = 'tablepress-wrap';

            var tableclone = table.cloneNode(true);
            tablewrap.appendChild(tableclone);

            table.parentNode.replaceChild(tablewrap, table);

        });
    });

    // App.init :: 공통 - 필터 (.filter)
    //   - 확장 토글 (.btn.expaded-toggler)
    App.prototype.contents.init.push(function () {
        var filters = document.querySelectorAll('main .entry-content .filter');
        if (!filters.length) return;

        filters.forEach(function (filter) {

            $(filter).on('click', '.btn.expaded-toggler', function (e) {

                var expaded = filter.getAttribute('aria-expanded');
                expaded = expaded == 'true' ? false : true; // 토글

                var fc = this.closest('.filter__main'); // 필터 컨테이너
                if (fc) {
                    var t = fc.nextElementSibling;
                    if (t) {
                        $(t).slideToggle(300, function () {
                            filter.setAttribute('aria-expanded', expaded ? 'true' : 'false');
                        });

                        return;
                    }
                }

                filter.setAttribute('aria-expanded', expaded ? 'true' : 'false');
            });

            /// 폼 ( Form )
            if (filter.tagName && filter.tagName.toLocaleLowerCase() == 'form') {

                /// 폼 ( Form ) : 체크박스 (초성 키 아이템 전체 선택 토글)
                $(filter).on('change', 'input[name="filter-item-keys"]', function (e) {
                    /// 검색 키 활성화
                    var fc = this.closest('.filter__content');
                    var fm = fc ? fc.previousElementSibling : null;

                    if (!fm) return;

                    const submit = fm.querySelector('button[type="submit"]');
                    if (submit) submit.click();
                });

                /// 폼 ( Form ) : 체크박스 (카테고리 아이템 전체 선택 토글)
                $(filter).on('change', 'input[type="checkbox"].select-all', function (e) {

                    var fic = this.closest('.filter-item__content'); // 필터 아이템 컨텐츠
                    var fic_items = fic ? fic.querySelectorAll('input[type="checkbox"]:not(.select-all)') : [];
                    if (!fic_items.length) return;

                    $(fic_items).prop('checked', this.checked);
                });

                /// 폼 ( Form ) : 버튼(button)
                $(filter).on('click', 'button', function (e) {

                    const form = this.closest('form.filter');
                    if (!form) return;

                    const formType = form.dataset['type'];
                    if (formType) e.preventDefault();

                    if (this.value == 'reset') {

                        /// input: Text
                        var inputs = form.querySelectorAll('input[type="text"]');
                        $(inputs).val('');

                        /// input: radio | checkbox
                        inputs = form.querySelectorAll('input:checked');
                        $(inputs).prop('checked', false);

                        document.location.href = window.location.href.split('?')[0];
                    } else if (this.value == 'submit') {

                        var s_query = {term_id: null, s_alp: null, s_keyword: null};

                        /// 검색: 키워드
                        const inputSearchKeyword = form.querySelector('input[name="s"]');
                        if (inputSearchKeyword && inputSearchKeyword.value.trim()) s_query['s_keyword'] = inputSearchKeyword.value;

                        if (formType == 'med-enc') {
                            /// Form: 의학백과
                            /// 필터: (그룹) 성별 (sex) / 연령 (age) / 신체계통 (body)
                            /// 필터: 문자열(keys)

                            var keys = ['sex[]', 'age[]', 'body[]', 'keys'];
                            for (var key of keys) {
                                let inputs = form.querySelectorAll('input[name="filter-item-' + key + '"]:checked');
                                if (!inputs.length) continue;

                                if (key != 'keys') {

                                    if (!s_query.term_id) s_query.term_id = [];
                                    s_query['term_id'].push(Array.from(inputs).map(function (input) {
                                        return input.value;
                                    }));

                                } else s_query['s_alp'] = inputs.length ? inputs[0].value : null;
                            } /// for 'keys'

                        } /// formType '의학백과'
                        else if (formType == 'test-list') {
                            /// Form: 의학백과
                            /// 필터: (그룹) 질병
                            /// 필터: 문자열(keys)

                            var keys = ['disease[]', 'keys'];
                            for (var key of keys) {
                                let inputs = form.querySelectorAll('input[name="filter-item-' + key + '"]:checked');
                                if (!inputs.length) continue;

                                if (key != 'keys') {

                                    if (!s_query.term_id) s_query.term_id = [];
                                    s_query['term_id'].push(Array.from(inputs).map(function (input) {
                                        return input.value;
                                    }));

                                } else s_query['s_alp'] = inputs.length ? inputs[0].value : null;
                            } /// for 'keys'

                        } /// formType '검사항목'


                        /// URL 쿼리 파싱
                        var url_query = '';

                        if (s_query['term_id']) {
                            url_query += url_query ? '&' : '?';
                            url_query += 'taxonomy=category&term_id=' + s_query['term_id'].join(',');
                        }
                        if (!s_query['s_keyword'] && s_query['s_alp']) {
                            url_query += url_query ? '&' : '?';
                            url_query += 's_alp=' + s_query['s_alp'];
                        }
                        if (s_query['s_keyword']) {
                            url_query += url_query ? '&' : '?';
                            url_query += 's_keyword=' + s_query['s_keyword'];
                        }

                        url_query += url_query ? '&' : '?';
                        url_query += 'page=1';

                        if (!url_query)
                            url_query = window.location.href.split('?')[0];

                        document.location.href = url_query;
                    } else if (this.value == 'reset__filter-item') { // 필터 아이템 리셋 (filter item reset)
                        const container = this.closest('.filter-item__content');
                        if (!container) return;

                        var inputs = container.querySelectorAll('input[type="checkbox"]');
                        $(inputs).prop('checked', false);

                    }

                });

            } /// 폼(Form)


        });

    });


    // App.init :: 페이지 (Page)
    App.prototype.contents.init.push(function () {

        if (!$('body').hasClass('page')) return;

        var sect;

        if ($('body').hasClass('home')) { /// 페이지: 홈

            /// 공통 (common)
            sect = document.querySelector('.section-content');
            if (sect && mapp.handler.gsap.enabled) {
                /// 텍스트 영역
                const infoTxts = sect.querySelectorAll('.txt-info');
                infoTxts.forEach(function (area) {

                    const data_ready_to = "fade-in-bottom";
                    const data_ready_to__img = "scale-in-center";
                    const class_ready_from = "d-ready-from";

                    const ihead = area.querySelector('.txt-info__head');
                    const ihead_mem = ihead ? ihead.querySelector('.mem') : null;
                    const ihead_slogan = ihead ? ihead.querySelector('.slogun') : null;

                    const icnt = area.querySelector('.txt-info__content');
                    const icnt_ps = icnt ? icnt.querySelectorAll('p') : [];

                    const concept_img_m = area.querySelector('.concept-imgs.mobile-only');

                    const btn_more = area.querySelector('a.btn.type-more');

                    const target_leave = function (e) {

                        if (typeof e == 'undefined') {
                            /// 초기화
                            if (ihead) {
                                if (ihead_mem) ihead_mem.dataset['readyTo'] = data_ready_to;
                                if (ihead_slogan) ihead_slogan.dataset['readyTo'] = data_ready_to;
                            } /// ihead 초기화

                            if (concept_img_m) {
                                concept_img_m.dataset['readyTo'] = data_ready_to__img;
                            } /// concep_img_m 초기화

                            if (icnt) {
                                icnt_ps.forEach(function (p) {
                                    p.dataset['readyTo'] = data_ready_to;
                                });
                            } /// icnt 초기화
                        }

                        /// to -> from
                        if (ihead) {
                            if (ihead_mem && !$(ihead_mem).hasClass(class_ready_from)) {
                                ihead_mem.style.animationDelay = '0s';
                                $(ihead_mem).addClass(class_ready_from);
                            }

                            if (ihead_slogan && !$(ihead_slogan).hasClass(class_ready_from)) {
                                ihead_slogan.style.animationDelay = '0s';
                                $(ihead_slogan).addClass(class_ready_from);
                            }
                        }

                        if (concept_img_m && !$(concept_img_m).hasClass(class_ready_from)) {
                            concept_img_m.style.animationDelay = '0s';
                            $(concept_img_m).addClass(class_ready_from);
                        }

                        if (icnt) {
                            icnt_ps.forEach(function (p) {
                                if (!$(p).hasClass(class_ready_from))
                                    p.style.animationDelay = '0s';
                                $(p).addClass(class_ready_from);
                            });
                        }

                        if (btn_more) {
                            gsap.to(btn_more, {scale: 0, autoAlpha: 0, duration: 1})
                        }

                    };

                    const target_enter = function (e) {
                        let count = 1;
                        const delay_unit = 0.3;

                        /// from -> to
                        if (ihead) {
                            if (ihead_mem && $(ihead_mem).hasClass(class_ready_from)) {

                                $(ihead_mem).removeClass(class_ready_from);
                            }

                            if (ihead_slogan && $(ihead_slogan).hasClass(class_ready_from)) {
                                ihead_slogan.style.animationDelay = String(delay_unit * count) + 's';
                                $(ihead_slogan).removeClass(class_ready_from);

                                count += 1;
                            }
                        }

                        if (concept_img_m && $(concept_img_m).hasClass(class_ready_from)) {
                            concept_img_m.style.animationDelay = String(delay_unit * count) + 's';
                            $(concept_img_m).removeClass(class_ready_from);
                            count += 1;
                        }

                        if (icnt) {
                            icnt_ps.forEach(function (p) {
                                p.style.animationDelay = String(delay_unit * count) + 's';

                                if ($(p).hasClass(class_ready_from))
                                    $(p).removeClass(class_ready_from);

                                count += 1;
                            });
                        }

                        if (btn_more) {
                            gsap.to(btn_more, {
                                scale: 1,
                                autoAlpha: 1,
                                ease: "bounce.inOut",
                                duration: 1,
                                delay: count * delay_unit
                            })

                            count += 1;
                        }
                    };

                    // area.dataset['readyTo'] = 'fade-in-bottom';
                    // $(area).addClass('d-ready-from');

                    ScrollTrigger.create({
                        markers: false,
                        trigger: area,
                        start: 'top+=25% 70%',
                        end: 'bottom 30%',
                        onLeaveBack: target_leave,
                        onLeave: target_leave,
                        onEnterBack: target_enter,
                        onEnter: target_enter
                    });

                    target_leave(); /// 초기화
                });

            } // sect 공통

            /// 소개 (About Us)
            sect = document.querySelector('.section-content .aboutus');
            if (sect) {

                /// 맵 영역 (map)
                const map = sect.querySelector('map[name="map-img-map"]');
                const map_wrapper = map ? map.closest('.map-wrapper') : null;
                const map_img = map_wrapper ? map_wrapper.querySelector('img[usemap]') : null;

                if (mapp.handler.gsap.enabled && map_wrapper) { // GSAP
                    const target = map_wrapper;

                    /// 로케이션 초기화
                    function map_reset() {
                        map.querySelectorAll('area').forEach(function (area) {

                            var pt = map_wrapper ? map_wrapper.querySelector('.location.' + area.dataset['location']) : null;
                            if (!pt) return;

                            var area_coords = area.getAttribute('coords');

                            if (area_coords) {
                                var [x, y, radius] = area_coords.split(',');

                                pt.style.top = parseInt(y) - (parseInt(radius) / 2) + 'px';
                                pt.style.left = parseInt(x) - (parseInt(radius) / 2) + 'px';
                            }
                        });

                    } // map_reset

                    /* GSAP 정의
          */
                    let doList = [];
                    const paramST = {
                        trigger: target,
                        start: 'top+=25% 70%',
                        end: 'bottom 30%',
                        Scrub: null,
                        markers: false
                    };

                    paramST.onLeaveBack =
                        paramST.onLeave = function (e) {
                            map_reset();

                            doList = gsap_from_to_kills(doList);
                            let usedDuration = 0;

                            const trigger = e ? e.trigger : this.trigger;
                            if (!trigger) return;

                            const ptsAll = trigger.querySelectorAll('.location'); /// 맵 포인트 : 전체
                            // const ptsMain = trigger.querySelectorAll('.location.ohc'); /// 맵 포인트 : OHC
                            // const ptsSub = trigger.querySelectorAll('.location:not(.ohc)'); /// 맵 포인트 : 기타

                            if (ptsAll.length) {

                                const pts = $(ptsAll).find('.point');
                                if (pts.length) {
                                    const defTo = {scale: 0, autoAlpha: 0};
                                    if (e) {
                                        let to = {duration: 1}
                                        doList.push(gsap.to(pts, Object.assign({}, defTo, to)));
                                    } else gsap.set(pts, defTo);
                                } // pts

                                const names = $(ptsAll).find('.name');
                                if (names.length) {
                                    const defTo = {x: 50, autoAlpha: 0};
                                    if (e) {
                                        let to = {duration: 1}
                                        doList.push(gsap.to(names, Object.assign({}, defTo, to)));
                                    } else gsap.set(names, defTo);
                                } // names

                            }
                        };

                    paramST.onEnterBack =
                        paramST.onEnter = function (e) {

                            if (typeof $().rwdImageMaps === 'function') $(map_img).rwdImageMaps();
                            map_reset();

                            doList = gsap_from_to_kills(doList);
                            let usedDuration = 0;

                            const trigger = e ? e.trigger : null;
                            if (!trigger) return;

                            const ptsAll = trigger.querySelectorAll('.location'); /// 맵 포인트 : 전체
                            if (!ptsAll.length) return;

                            const ptsMain = trigger.querySelectorAll('.location.ohc'); /// 맵 포인트 : OHC
                            const ptsSub = trigger.querySelectorAll('.location:not(.ohc)'); /// 맵 포인트 : 기타

                            if (ptsMain.length) {

                                let indexs = [];
                                const pts = names = [];

                                for (var i = 0; i < ptsMain.length; i++) {
                                    indexs.push(i);
                                }
                                shuffleArray(indexs); // suffled array

                                for (var i of indexs) {
                                    pts.push(ptsMain[i].querySelector('.point'));
                                    names.push(ptsMain[i].querySelector('.name'));
                                }

                                if (pts.length) {

                                    const defTo = {scale: 1, autoAlpha: 1};

                                    doList.push(
                                        gsap.to(pts, Object.assign({}, defTo, {
                                            duration: 1,
                                            stagger: 0.1,
                                            ease: "bounce.inOut"
                                        }))
                                    );

                                } // pts.length

                                if (names.length) {

                                    const defTo = {x: 0, autoAlpha: 1};

                                    doList.push(
                                        gsap.to(names, Object.assign({}, defTo, {
                                            duration: 1,
                                            stagger: 0.1,
                                            ease: "power4.out"
                                        }))
                                    );

                                } // names.length

                            }  // ptMain

                            if (ptsSub.length) {

                                let indexs = [];
                                const pts = names = [];

                                for (var i = 0; i < ptsMain.length; i++) {
                                    indexs.push(i);
                                }
                                shuffleArray(indexs); // suffled array

                                for (var i of indexs) {
                                    pts.push(ptsSub[i].querySelector('.point'));
                                    names.push(ptsSub[i].querySelector('.name'));
                                }

                                if (pts.length) {

                                    const defTo = {scale: 1, autoAlpha: 1};

                                    doList.push(
                                        gsap.to(pts, Object.assign({}, defTo, {
                                            duration: 0.6,
                                            stagger: 0.1,
                                            ease: "bounce.inOut"
                                        }))
                                    );

                                } // pts.length

                                if (names.length) {

                                    const defTo = {x: 0, autoAlpha: 1};

                                    doList.push(
                                        gsap.to(names, Object.assign({}, defTo, {
                                            duration: 0.6,
                                            stagger: 0.1,
                                            ease: "power4.out"
                                        }))
                                    );

                                } // names.length


                            } // ptsSub

                        };

                    paramST.onLeaveBack.call(paramST, null);
                    ScrollTrigger.create(paramST);
                }
            }

            // gsap.from( target, {
            //   autoAlpha: 0,
            //   scrollTrigger: {  }
            // } );

            /// 연구소 : 환자 (LAB for Patient)
            sect = document.querySelector('.section-content .patient');
            if (sect && mapp.handler.gsap.enabled) {
                // GSAP
                const target = sect;

                /// 이미지 영역
                const imgWrapPC = sect.querySelector('.concept-imgs.pc-only');
                const imgWrapMobile = sect.querySelector('.concept-imgs.mobile-only');

                const target_leave = function (e) {

                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img1 = imgWrapPC.querySelector('.im-1 img');
                        const img2 = imgWrapPC.querySelector('.im-2');

                        gsap.to(img1, {x: -100, autoAlpha: 0, duration: 1});
                        gsap.to(img2, {x: 100, autoAlpha: 0, duration: 1});
                    }
                };

                const target_enter = function (e) {

                    /// 반응형 이미지 맵 초기화
                    target_leave();

                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img = imgWrapPC.querySelector('.im-1 img');
                        const imgsub = imgWrapPC.querySelector('.im-2');

                        gsap.to(img, {x: 0, autoAlpha: 1, ease: "expo.in", duration: 1});
                        gsap.to(imgsub, {x: 0, autoAlpha: .2, ease: "expo.out", duration: 1});
                    }
                };

                target_leave();

                ScrollTrigger.create({
                    markers: false,
                    trigger: target,
                    start: 'top+=25% 70%',
                    end: 'bottom 30%',
                    onLeaveBack: target_leave,
                    onLeave: target_leave,
                    onEnterBack: target_enter,
                    onEnter: target_enter,
                });
            }

            /// 연구소 : 의사 (LAB for Dotor)
            sect = document.querySelector('.section-content .doctor');
            if (sect && mapp.handler.gsap.enabled) {
                // GSAP
                const target = sect;

                /// 이미지 영역
                const imgWrapPC = sect.querySelector('.concept-imgs.pc-only');
                const imgWrapMobile = sect.querySelector('.concept-imgs.mobile-only');

                const target_leave = function (e) {

                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img1 = imgWrapPC.querySelector('.im-3 img');
                        const img2 = imgWrapPC.querySelector('.im-4');

                        gsap.to(img1, {scale: 0, autoAlpha: 0, duration: 1});
                        gsap.to(img2, {scale: 0, autoAlpha: 0, duration: 1});
                    }
                };

                const target_enter = function (e) {
                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img1 = imgWrapPC.querySelector('.im-3 img');
                        const img2 = imgWrapPC.querySelector('.im-4');

                        gsap.to(img1, {scale: 1, autoAlpha: 1, ease: "expo.out", duration: 1.5, delay: 0});
                        gsap.to(img2, {scale: 1, autoAlpha: .2, ease: "expo.out", duration: 1});
                    }
                };

                target_leave();

                ScrollTrigger.create({
                    markers: false,
                    trigger: target,
                    start: 'top+=25% 70%',
                    end: 'bottom 30%',
                    onLeaveBack: target_leave,
                    onLeave: target_leave,
                    onEnterBack: target_enter,
                    onEnter: target_enter,
                });
            }

            /// 클리닉 (clinic)
            sect = document.querySelector('.section-content .clinic');
            if (sect && mapp.handler.gsap.enabled) {
                // GSAP
                const target = sect;

                /// 이미지 영역
                const imgWrapPC = sect.querySelector('.concept-imgs.pc-only');
                const imgWrapMobile = sect.querySelector('.concept-imgs.mobile-only');

                const target_leave = function (e) {

                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img = imgWrapPC.querySelector('.im-5 img');
                        const imgsub = imgWrapPC.querySelector('.im-6');

                        gsap.to(img, {x: 100, y: -100, autoAlpha: 0, duration: 1});
                        gsap.to(imgsub, {x: -100, y: 100, autoAlpha: 0, duration: 1});
                    }
                };

                const target_enter = function (e) {
                    /// 컨셉 이미지 영역 : PC
                    if (imgWrapPC) {
                        const img = imgWrapPC.querySelector('.im-5 img');
                        const imgsub = imgWrapPC.querySelector('.im-6');

                        gsap.to(img, {x: 0, y: 0, autoAlpha: 1, ease: "expo.in", duration: 1});
                        gsap.to(imgsub, {x: 0, y: 0, autoAlpha: .2, ease: "expo.out", duration: 1});
                    }
                };

                target_leave();

                ScrollTrigger.create({
                    markers: false,
                    trigger: target,
                    start: 'top+=25% 70%',
                    end: 'bottom 30%',
                    onLeaveBack: target_leave,
                    onLeave: target_leave,
                    onEnterBack: target_enter,
                    onEnter: target_enter,
                });
            }

        } // 소개 (About Us)
        else if ($('body').hasClass('sign-up')) { /// 페이지: 회원가입 페이지  ***

            const main = document.querySelector('main');
            const form = main ? main.querySelector('.form-signup') : null;

            const updated = getURIQuery('updated');
            if (form && updated) {

                const data = new FormData();
                // data.append( 'token', token );
                data.append('key', 'snsProfile');

                /**
                 * defined form input fields
                 */
                    // + 2024.03.25 input: mobile unrequried
                    // (temporary, only until June)
                let input_mobile = form.querySelector('input[name="mobile"]');
                if (input_mobile) {
                    input_mobile.classList.remove('required');

                    const formGroup = input_mobile.closest('.form-group');
                    const formGroupLB = formGroup.querySelector('label.required');
                    if (formGroupLB) formGroupLB.classList.remove('required');
                }


                const ajaxOptions = {method: 'POST', data: data};

                /* defined ajax completed callback function
        */
                const ajaxCallback = function (response) {

                    let data = null;
                    try {

                        data = typeof response == 'string' ? JSON.parse(response) : response;

                        if (
                            !data.hasOwnProperty('success')
                            || !data.hasOwnProperty('doc')
                        ) throw new Error('invalid data format error.');

                        if (data['success']) {

                            const dataDoc = data['doc'];
                            if (!dataDoc) throw new Error('invalid data format error.');

                            /**
                             * init user profile
                             */

                                // issuer
                                // accessToken, avatar,  email, email_verified, firstName, lastName, midName, locale,

                            const fields = [
                                    {type: 'text', name: 'first_name'},
                                    {type: 'text', name: 'mid_name'},
                                    {type: 'text', name: 'last_name'},
                                    {type: 'email', name: 'email'},
                                    // { type: 'tel', name: 'mobile' },
                                    // { type: 'text', name: 'ref_code' },
                                    // { type: 'radio', name: 'gender' },
                                    {type: 'text', name: 'birthdate'}, // + 2024.06.18
                                    // { type: 'text', name: 'city' },
                                    // { type: 'select', name: 'country' }, // country -> locale
                                    // { type: 'password', name: 'password' },
                                    // { type: 'password', name: 'password_confirm' },
                                    // { type: 'radio', name: 'promotion_email' },
                                    // { type: 'radio', name: 'promotion_sms' }
                                ];

                            for (const field of fields) {
                                const type = field.type;
                                const key = field.name;

                                const keycc = key.split('_').map(function (txt, i) {
                                    return i == 0 || txt.trim() == '' ? txt : txt.charAt(0).toUpperCase() + txt.slice(1);
                                }).join(''); // key to cc format

                                let input = null;

                                input = form.querySelector('input[name="' + key + '"]');
                                if (!input) continue;


                                input.value = dataDoc.hasOwnProperty(keycc) ? dataDoc[keycc] : '';

                                if (key == 'email') input.readOnly = true;


                            }

                            /**
                             * output form notifycation message
                             */
                            const formNoti = form.querySelector('.noti');
                            if (dataDoc.hasOwnProperty('issuer') && formNoti) {

                                // get <svg>
                                const icSVG = formNoti.querySelector('svg');
                                /// EL.cloneNode(true) :: 자식노드 복제

                                const messages = [];

                                messages.push(mappLanguages.getMessage('system.messages.signup_sns_login_intro', 'Your %d Account has been successfully verified.<br>Please enter the additional information below to complete your OHKZ account creation.'));
                                messages.push(mappLanguages.getMessage('system.messages.signup_sns_login_warn_required_fields', 'Please fill in the required field.'));

                                messages[0] = messages[0].replace('%d', dataDoc['issuer'].replace(/^\w/, function (match) {
                                    return match.toUpperCase();
                                })); // change %d to SNS domain

                                let html = '';

                                messages.forEach(function (msg) {
                                    const el = document.createElement('p');
                                    // const ic = icSVG.cloneNode(true);

                                    const elc1 = document.createElement('span');
                                    elc1.appendChild(icSVG.cloneNode(true));  // clone icon

                                    const elc2 = document.createElement('span');
                                    elc2.innerHTML = msg;

                                    el.appendChild(elc1);
                                    el.appendChild(elc2);

                                    html += '<p>' + el.innerHTML + '</p>';
                                });

                                formNoti.innerHTML = html;

                            } // form notifycation


                        }

                    } catch (err) {
                        /// console.error('Error:', err);
                        console.error(err, response);

                        // move to logout
                        document.location.replace(wp_ohc.logout); // 토큰 및 사용자 기본 프로필 갱신 실패 -> 로그아웃 페이지로 이동 (계쩡 초기화)
                    }


                    // try {

                    //   data = typeof response == 'string' ? JSON.parse( response ) : response;

                    //   if ( ! data.hasOwnProperty('success') || ! data.hasOwnProperty('doc') )
                    //       throw new Error('invalid data format error.');

                    //   if ( data['success'] ) {

                    //     const dataDoc = data['doc'];

                    //     const user = dataDoc.hasOwnProperty('accessor') ? dataDoc['accessor'] : dataDoc['user'];

                    //     const uid = user._id;

                    //     if ( ! user.hasOwnProperty('_profile') )
                    //       throw new Error('invalid data format error.');

                    //     const userProfile = user['_profile'];

                    //     /**
                    //      * 사용자 프로필 초기화
                    //      *   - user
                    //      */
                    //     for ( const key of [ 'emails', 'mobiles' ] ) {

                    //       let
                    //         col = user[key],
                    //         name = key;

                    //       if ( ! col || ! col.length ) continue;

                    //       let val = col[0].value;

                    //       if ( key == 'emails' ) name = 'email';
                    //       else if ( key == 'mobiles' ) name = 'mobile';

                    //       let input = form.querySelector('input[name="' + name + '"]');
                    //       if ( ! input ) continue;
                    //       else input.value = val;

                    //       input.dataset['verification'] = col[0].hasOwnProperty('verified') && col[0].verified ? '1' : '0';

                    //       if ( name == 'email' ) input.disabled = true; // input.readOnly = true; // actvied readonly
                    //       if ( name == "mobile" && val ) input.dataset['verification'] = '1'; // Maintain previous mobile verification status (fixed)
                    //     }

                    //     const fields = [
                    //       { type: 'text', name: 'first_name' },
                    //       { type: 'text', name: 'mid_name' },
                    //       { type: 'text', name: 'last_name' },
                    //       { type: 'text', name: 'ref_code' },
                    //       { type: 'radio', name: 'gender' },
                    //       { type: 'text', name: 'birthdate' },
                    //       { type: 'text', name: 'city' },
                    //       { type: 'select', name: 'country' }, // country -> locale
                    //       { type: 'password', name: 'password' },
                    //       { type: 'password', name: 'password_confirm' },
                    //       { type: 'radio', name: 'promotion_email' },
                    //       { type: 'radio', name: 'promotion_sms' }
                    //     ];

                    //     for ( const field of fields ) {

                    //       const type = field.type;
                    //       const key = field.name;

                    //       const keycc = key.split('_').map( function ( txt, i ) { return i == 0 ||  txt.trim() == '' ? txt : txt.charAt(0).toUpperCase() + txt.slice(1); } ).join(''); // key to cc format

                    //       let input = null;

                    //       /**
                    //        * reset input values
                    //        */
                    //       if ( type == 'radio' ) {
                    //         // <input typ="radio">
                    //         const inputValue = userProfile.hasOwnProperty( keycc ) ? userProfile[ keycc ] : null;

                    //         if ( [ 'promotion_email', 'promotion_sms' ].indexOf( key ) !== -1 ) {
                    //           // Yes(1) or No(0)
                    //           input = form.querySelector('input[name="' + key + '"][value="' + ( inputValue ? '1' : '0' ) + '"]');
                    //         }
                    //         else {
                    //           input = form.querySelector('input[name="' + key + '"][value="' + ( inputValue ? inputValue : '' ) + '"]');
                    //         }

                    //         if ( input ) input.checked = true;

                    //         input = form.querySelectorAll('input[name="' + key + '"]');

                    //       }
                    //       else if ( type == 'select' ) {
                    //         // <select>
                    //         input = form.querySelector('select[name="' + key + '"]');
                    //         if ( ! input ) continue;
                    //         else input.value = userProfile.hasOwnProperty( keycc ) ? userProfile[ keycc ] : '';
                    //       }
                    //       else {
                    //         // <input typ="*">
                    //         input = form.querySelector('input[name="' + key + '"]');
                    //         if ( ! input ) continue;
                    //         else input.value = userProfile.hasOwnProperty( keycc ) ? userProfile[ keycc ] : '';
                    //       }

                    //       if ( ! input ) continue;

                    //       /**
                    //        * reset input disabled & display toggle
                    //        */
                    //       let filter = [
                    //         'ref_code',
                    //         'password',
                    //         'password_confirm',
                    //         // 'gender',
                    //         'birthdate',
                    //         'country',
                    //         'city'
                    //       ];
                    //       if ( filter.indexOf( key ) !== -1 ) {

                    //         if ( input instanceof Node ) {
                    //           // single node
                    //           input.disabled = true;

                    //           if ( key != 'password_confirm' ) {
                    //             const row = input.closest( '.row' );
                    //             if ( row ) row.style.display = 'none'; // display 'none' toggler
                    //           }
                    //         }
                    //         else {
                    //           // multiple node ( nodeList, nodes )
                    //           $(input).prop('disabled', true);
                    //           const row = input[0].closest( '.row' );
                    //           if ( row ) row.style.display = 'none'; // display 'none' toggler
                    //         }
                    //       }

                    //     } // end for fields

                    //     form.dataset['updated'] = '1'; // activated update mode
                    //     form.dataset['uid'] = uid;

                    //     $(form).data('user', user); // used jQuery in-cache
                    //   }
                    //   else throw new Error(data['message']);

                    // }
                    // catch ( err ) {
                    //   /// console.error('Error:', err);
                    //   console.error( err, response );

                    //   // move to logout
                    //   document.location.replace( wp_ohc.logout ); // 토큰 및 사용자 기본 프로필 갱신 실패 -> 로그아웃 페이지로 이동 (계쩡 초기화)
                    // }
                }

                // OHCAPI.get_user ( ajaxOptions, ajaxCallback );
                OHCAPI.get_session(ajaxOptions, ajaxCallback);

            } // form && updated
            else if (form) {

                let input_mobile = form.querySelector('input[name="mobile"]');
                if (input_mobile) {
                    let mobile = getURIQuery('mobile');
                    if (mobile) {
                        mobile = decodeURIComponent(mobile);

                        var telInput = window.intlTelInputGlobals.getInstance(input_mobile);
                        telInput.setNumber(mobile); // init country (default value)

                        const countryData = telInput.getSelectedCountryData();
                        telInput.setCountry(countryData.iso2); // init country (default value)

                        // telInput.setNumber( mobile ); // init country (default value)
                        input_mobile.value = mobile;
                        input_mobile.dataset['origin'] = mobile;
                        // $(input_mobile).val('abc');
                    }
                }


            }

        }

    });


    // App.init :: 포스트 (post, single)
    App.prototype.contents.init.push(function () {
        if (!$('body').hasClass('single')) return;

        var sect;

        var ec = document.querySelector('.entry-content');
        const main = ec ? ec.closest('main') : null;

        /// 포스트 '의사'
        if ($('body').hasClass('single-doctors') && ec) {

            /// 프로필
            const ecProfile = ec.querySelector('.profile');
            if (ecProfile) {
                $(ecProfile).on('click', '.btn.toggler', function () {

                    const wrap = this.closest('.profile');

                    const ec_p1 = wrap.querySelector('.profile-1'); // profile 1
                    const ec_p2 = wrap.querySelector('.profile-2'); // profile 2

                    var expanded = wrap.getAttribute('aria-expanded');
                    expanded = expanded == '1' ? 0 : 1; // toggled

                    var ec_current_h = expanded ? ec_p1.clientHeight + ec_p2.clientHeight : ec_p1.clientHeight;

                    wrap.style.height = String(ec_current_h) + 'px';

                    wrap.setAttribute('aria-expanded', expanded); /// aria-expanded 업데이트

                });

                // readmore
                const ecProfile1 = ecProfile.querySelector('.profile-1');
                if (ecProfile1) {
                    $(ecProfile1).on('click', 'a.text-readmore-toggler', function (e) {
                        const prompt = this.parentNode;
                        const t = prompt ? prompt.previousElementSibling : null;

                        if (!t) return;

                        const rootEl = this.closest('.profile');
                        const ecP1 = rootEl.querySelector('.profile-1'); // profile 1
                        const ecP2 = rootEl.querySelector('.profile-2'); // profile 2

                        if (ecP1 && ecP2) {
                            var ec_current_h = ecP1.clientHeight;

                            var el_expanded = rootEl.getAttribute('aria-expanded');
                            if (el_expanded == '1') ec_current_h += ecP2.clientHeight;

                            rootEl.style.height = String(ec_current_h) + 'px';
                        } // profile 1 & 2

                    });
                }

            }
        } else if ($('body').hasClass('single-test_item') && ec) { /// 포스트 '검사항목'

            /* <h1> headline focusing
      */
            if (main) {
                let target = null;
                for (const __el of main.children) {

                    if ($(__el).hasClass('breadcrumb-wrapper')) continue;
                    else target = __el;

                    break;
                }

                if (target) {
                    let scroll_top = $(target).offset().top;

                    const head = document.getElementById('site-header');
                    if (head) {
                        scroll_top -= (head.clientHeight + $(head).offset().top);
                    }

                    $('body,html').animate({scrollTop: scroll_top}, 300, function () {
                        /// ---f-scroll-y
                        setTimeout(function () {
                            $('body').addClass('--f-scroll-y');
                        }, 450);

                    });
                }
            }


            const ecHead = document.querySelector('.entry-header');
            if (ecHead) {
                const ecThumb = ecHead.querySelector('.entry-thumb');
                if (ecThumb) ecHead.style.minHeight = ecThumb.clientHeight + 'px';
            }

            if (ec) {
                const formWrap = ec.querySelector('.contact-form-wrapper');
                if (formWrap) {
                    $(formWrap).on('click', '.btn.btn-opend', function (e) {
                        const wrap = this.closest('.contact-form-wrapper');
                        if (!wrap) return;

                        let expanded = wrap.getAttribute('aria-expanded') && wrap.getAttribute('aria-expanded') == '1' ? false : true;

                        wrap.setAttribute('aria-expanded', expanded ? '1' : '-1');
                    });
                } // form
            }
        }
    });

    // App.resize :: 포스트 (post, single)
    App.prototype.contents.resize.push(function () {
        if (!$('body').hasClass('single')) return;

        var ec = document.querySelector('.entry-content'); // entrty-content

        /// 포스트 '의사'
        if ($('body').hasClass('single-doctors') && ec) {

            /// 프로필 영역
            const ecProfile = ec.querySelector('.profile');
            if (ecProfile) {

                let ec_p_max_h = 0; // 프로필 영역 최대 높이

                const ec_p1 = ecProfile.querySelector('.profile-1');
                const ec_p2 = ecProfile.querySelector('.profile-2');

                if (ec_p1 && ec_p2) { // contact-form 을 사용 중인 경우

                    ec_p_max_h += ec_p1 ? ec_p1.clientHeight : 0;
                    ec_p_max_h += ec_p2 ? ec_p2.clientHeight : 0;

                    var expanded = ecProfile.getAttribute('aria-expanded');
                    if (expanded == null || expanded !== '1') {
                        ecProfile.setAttribute('aria-expanded', '0');
                        ecProfile.style.height = String(ec_p1 ? ec_p1.clientHeight : ec_p_max_h) + 'px';
                    } else ecProfile.style.height = String(ec_p_max_h) + 'px';

                    /// 프로필 영역 배경 리사이즈
                    const profileBg = ecProfile.querySelector('.profile__bg');
                    if (profileBg) {

                        ec_p1.querySelectorAll('.text-readmore').forEach(function (txt) {
                            for (const child of txt.children) {
                                if (child && child.clientHeight)
                                    ec_p_max_h += child.clientHeight;
                            }
                        });

                        profileBg.style.height = String(ec_p_max_h) + 'px';
                    }

                }

            } // ecProfile
        } else if ($('body').hasClass('single-test_item') && ec) { /// 포스트 '검사항목'

            const ecHead = document.querySelector('.entry-header');
            if (ecHead) {
                const ecThumb = ecHead.querySelector('.entry-thumb');
                if (ecThumb) ecHead.style.minHeight = ecThumb.clientHeight + 'px';
            }
        }


    });


    const mapp = new App(); // 메인 어플리케이션 함수형 객체 인스턴스 생성

    let handler_e_resize =
        handler_e_scroll = null;

    /* Window : 로드 이벤트 바인드
  */
    $(window).on('load', function () {
        const spuBoxes = document.querySelectorAll('.spu-box');
        Array.from(spuBoxes).forEach(function (box) {

            const prefix = 'spu';

            try {
                let settings = JSON.parse(box.dataset['settings']);

                const boxId = settings['id']; /// popup box 'id'

                const boxSettings = settings['settings'];

                if (
                    boxSettings['close_on_conversion'] !== '0'
                    || boxSettings['closing_cookie_duration'] !== '0'
                ) return;

                /* create closing chekcbox
        */
                const elContainer = box.querySelector('.' + prefix + '-container');
                const elContent = elContainer ? elContainer.querySelector('.' + prefix + '-content') : null;
                if (elContent) {

                    /* create new <p>, checkbox line
          */
                    let wrap = document.createElement('p');
                    wrap.className = 'mt-1 mb-0';

                    // - create input checkbox
                    let html_content_msg = mappLanguages.getMessage('system.messages.popup_closing_cookie_checkbox_label', 'Do not open pop-ups for today.');
                    let html_content = '<label class>';  /// -- open label, input wrapper
                    html_content += '<input type="checkbox" class="spu-close-popup spu-close-oneday" id value="1" data-id="' + boxId + '" />';
                    html_content += '<span>' + html_content_msg + '</span>'; // -- msg
                    html_content += '</label>'; /// -- close label, input wrapper

                    wrap.innerHTML = html_content;
                    elContent.appendChild(wrap);

                    // - bind checkbox
                    const input = wrap.querySelector('input[type="checkbox"]');
                    input.addEventListener("click", function (e) {
                        /// set cookie
                        /// one day !
                        let cookie_name = boxSettings['closing_cookie_name'];
                        setCookie(cookie_name, 'true', 1);
                    });


                } // elContent
                return;
            } catch (err) {
            }


        });


        /// 반응형 이미지 맵 초기화
        if (typeof $().rwdImageMaps === 'function') {
            $('img[usemap]').rwdImageMaps();
        }

        /// 엘리멘트 공통 초기화 및 바인드
        $('select:not(.no-nice-select, .def-select)').niceSelect(); /// select to ul

        /// 엘레멘트 <select> : 언어
        $('select.language-select').on('change', function () {
            if (!this.value || this.value === '-1') return;

            /// <select> 에서 언어 코드 추출
            var language_code = null;

            for (const item of this.options) {
                if (item.value == this.value) {
                    language_code = item.dataset['languageCode'];
                    break;
                }
            }

            /// 쿠키 저장
            /// 쿠키 사용하지 않음 - 최초 로드 외  페이지 로드 시 갱신되도록 변경
            // var exp_date = new Date();
            // exp_date.setDate(exp_date.getDate() + 1); // 1 일 (변경 시점마다 갱신)
            // document.cookie = "accept_language=" + encodeURIComponent(language_code) + "; expires=" + exp_date.toUTCString() + "; path=/";

            window.location.href = this.value;
        });

        /// 엘레멘트 <select> : 검색 필터
        $('select.filter-select').on('change', function (e) {
            if (!this.value || this.value === '-1') window.location.href = "";
            else window.location.href = this.value;
        });

        /// common-handler.js 초기화
        if (typeof OHCHandler !== 'undefined') {
            mapp.handler = OHCHandler;
            mapp.handler.gsap.init();
        }

        mapp.header.init();
        mapp.footer.init();
        mapp.dateRangePicker.init();

        mapp.setReadmoreText(); /// 엘레멘트 텍스트 - "Readmore"
        mapp.modal.init();

        if (mapp.contents.init && mapp.contents.init.length) {
            mapp.contents.init.forEach(function (callback) {
                callback();
            })
        }

    });

    /* Window : 리사이즈 이벤트 바인드
  */
    $(window).on('resize', function (e) {

        mapp.setReadmoreText(); /// 엘레멘트 텍스트 - "Readmore"

        if (mapp.contents.resize && mapp.contents.resize.length) {
            mapp.contents.resize.forEach(function (callback) {
                callback();
            })
        }

        // if (  ! e.hasOwnProperty('originalEvent') ) return;
        if (e.hasOwnProperty('originalEvent')) {
            if (handler_e_resize != null) clearTimeout(handler_e_resize);

            handler_e_resize = setTimeout(function () {
                /// 반응형 이미지 맵 초기화
                if (typeof $().rwdImageMaps === 'function') {
                    $('img[usemap]').rwdImageMaps();
                }

                /// common-handler.js 리사이즈 및 새로고침
                if (mapp.handler) {
                    mapp.handler.gsap.refresh();
                }

                if (mapp.header && mapp.header.resize) mapp.header.resize(e);
            }, 600);
        }


    });

    /* Window : 스크롤 이벤트 바인드
  */
    $(window).on('scroll', function (e) {

        var scrollTop = document.body.scrollTop || document.documentElement.scrollTop;

        if (mapp) {

            // -1 : 위, 1: 아래
            let scrollDirection = scrollTop > mapp.__scroll_y ? 1 : -1;


            if ($('body').hasClass('--f-scroll-y')) {

                if (scrollDirection === -1)
                    $('body,html').animate({scrollTop: 0}, 300);

                $('body').removeClass('--f-scroll-y');
            }

            mapp.__scroll_y = scrollTop; // updated scroll Y
        }

    });
  /**
     * Fast Reservation Login Trigger
     * - fast-reservation-login 클래스를 가진 버튼 클릭시 로그인 확인 모달 표시
     */
  $('.fast-reservation-login, input.fast-reservation-login').on('click', function(e) {
    e.preventDefault();

    /* open modal
    */
    const txts = { /// title & message
        title: mappLanguages.getMessage('system.title.wc_cart_fail_signin', 'Sign in Request'),
        messages: [
            mappLanguages.getMessage('system.messages.wc_add_to_cart_fail_signin', 'This service requires Sign in. Would you like to Sign in?')
        ]
    };

    let path = '';
    if (typeof wp_ohc != 'undefined' && wp_ohc.languages) {
        const lang = wp_ohc.languages;
        if (lang.origianl !== lang.current) path = '/' + lang.current;
    }
    path += '/sign-in';

    mapp.modal.open('confirm-message--noless', {
        contents: {
            title: txts.title,
            messages: txts.messages,
        },
        redirect_url: (typeof wp_ohc != 'undefined' ? wp_ohc.home_url : '') + path,
        labels: {
            confirm: mappLanguages.getMessage('system.messages.confirm_ok', 'Confirm'),
            cancel: mappLanguages.getMessage('system.messages.confirm_cancel', 'Cancel')
        }
    });

});

})(jQuery);