if ( typeof $ == "undefined" ) var $ = jQuery.noConflict();

// 상단 메뉴 스크롤 고정
function header_fix(){
	var position = $(window).scrollTop();
	var height = $("header").height();
	if(position > 70){
		$(".header-wrap").addClass("h-fixed");
		$("#sub-visual").addClass("s-fixed");   // 서브 페이지 위치 고정
		$(".visual-open").addClass("s-height");
		//$("main").css('margin-top','0');
		$(".sub-menu").addClass("m-fixed");
		
	}
	else if(position < 70){
		$(".header-wrap").removeClass("h-fixed");
		$(".sub-menu").removeClass("m-fixed");     
		$(".visual-open").removeClass("s-height");
	}
}
jQuery(document).ready(function() {
	// 초기에 실행되는 함수
	setPaddingTop();
  
	// 브라우저 크기가 변경될 때마다 실행되는 함수
	$(window).resize(function() {
	  setPaddingTop();
	});
  });
  
  function setPaddingTop() {
	// 해당 클래스의 높이 값을 가져옵니다.
	var heightValue = $('header').height();
  
	// padding-top 값을 높이 값으로 설정합니다.
	$('#main-visual').css('padding-top', heightValue + 'px');
	$('#sub-visual').css('padding-top', heightValue + 'px');
  }
jQuery(document).ready(function($){
	$('.bt-reserve').click(function(){
		$('.contactform').slideToggle(500);
	})
	header_fix();
});

jQuery(window).scroll(function($) {
	header_fix();
});

jQuery(document).ready(function($){	

	// 바깥 영역 클릭 시 팝업 닫기
	$(document).mouseup(function (e) {
		var popup = $("#full-pop");


		$(".ohc-total-menu").on("click", function() {
			$(".full-open").toggleClass("container__open");
			$(".jbMenu").toggleClass("hidden");
			$(".ohc-total-menu").toggleClass("close");
		});          

		$(".close").on("click", function() {
			$(".full-open").removeClass("container__open");
			$(".jbMenu").removeClass("hidden");
			$(".ohc-total-menu").removeClass("close");
		});

		// 팝업 외부를 클릭하면 팝업을 닫습니다.
		if (!popup.is(e.target) && popup.has(e.target).length === 0) {
			popup.removeClass("container__open");
			$(".ohc-total-menu").removeClass("close");
			$(".jbMenu").removeClass("hidden");
		}

		

		// $("#place_order").click(function(){
		// 	//$('#target').submit();
		// 	alert('확인');
		// });

		// Show modal
		// $("#showModalBtn").click(function () {
		// 	$("#modal").fadeIn();
		// });

		$("#showModalBtn").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#modal").fadeIn();
		});
		$("#verifyModalBtn").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#modal-verify").fadeIn();
		});
		$("#removeR").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#remove-product").fadeIn();
		});
		$("#removeA").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#removeAll").fadeIn();
		});
		$("#orderdetail").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#od-detail").fadeIn();
		});
		$("#reviewdetail").click(function (e) {
			e.preventDefault(); // Prevent the default behavior of the anchor tag
			$("#review").fadeIn();
		});
		//$("#set-sns").click(function (e) {
		//	e.preventDefault(); // Prevent the default behavior of the anchor tag
		//	$("#social_connect").fadeIn();
		//});
	
		// Hide modal
		$(".closeBtn").click(function () {
			$("#modal").fadeOut();
			$("#modal-verify").fadeOut();
			$("#remove-product").fadeOut();
			$("#removeAll").fadeOut();
			$("#od-detail").fadeOut();
			$("#review").fadeOut();
			//$(".mygnbleftmenu").fadeOut();
			//$("#social_connect").fadeOut();
		});
		$("#closeModalBtn").click(function () {
			$(".mygnbleftmenu").fadeOut();
		});
		// Close modal if clicked outside of modal content
		$(window).click(function (e) {
			if ($(e.target).hasClass("modal-pop")) {
				$("#modal").fadeOut();
				$("#modal-verify").fadeOut();
			}
		});
		
	});

	$('.star-rating > .star').click(function() {
		$(this).parent().children('span').removeClass('on');
		$(this).addClass('on').prevAll('span').addClass('on');
	})

	// 채혈소예약 버튼 토글
	$('.btn-reserve').on("click", function() {
		$('.reservation-form').slideToggle('slow');
	});

	$('.ohc-signin').on("click", function(){
		// $('.sub-toggle-menu').slideToggle('slow');
	});
	
	var $lis = $('.gutena-tab-title');
	var numOfItems = $lis.length;
	var width = 100 / numOfItems;

	$lis.css('width', width +'%');

});

// 장바구니 버튼 수량 증가
function increaseValue() {
	var currentValue = parseInt(document.getElementById("myInput").value);
	document.getElementById("myInput").value = currentValue + 1;
}
// 장바구니 버튼 수량 감소
function decreaseValue() {
	var currentValue = parseInt(document.getElementById("myInput").value);
	if (currentValue > 0) {
		document.getElementById("myInput").value = currentValue - 1;
	}
}

jQuery(document).ready(function() {
	// 함수를 정의하여 .menu-select 요소의 top 값을 설정하는 로직을 재사용합니다.
	function setMenuSelectTop() {
	  // #wpadminbar 요소의 유무를 확인합니다.
	  if ($('#wpadminbar').length) {
		// #wpadminbar가 있을 경우
		var heightValue = $('#wpadminbar').height() + $('header').height();
	  } else {
		// #wpadminbar가 없을 경우
		var heightValue = $('header').height();
	  }
	  
	  // 브라우저의 너비 값을 확인합니다.
	  if ($(window).width() < 991) {
		// 브라우저 너비가 991 미만일 경우
		var heightValue = $('#site-header').height();
	  }
	  
	  // .menu-select 요소의 top 값을 설정합니다.
	  $('.memu-select').css('top', heightValue + 'px');
	}
	
	// 페이지 로드 시 .menu-select 요소의 top 값을 설정합니다.
	setMenuSelectTop();
	
	// 윈도우 리사이즈 이벤트를 감지하여 .menu-select 요소의 top 값을 업데이트합니다.
	$(window).resize(function() {
	  setMenuSelectTop();
	});
  });

// 아코디언으로 구현했을때
$(document).ready(function() {
	$('.rt-header').click(function() {
	  // 클릭한 아코디언 항목의 컨텐츠를 토글
	  $(this).next('.rt-content').slideToggle();
	  
	  // 다른 아코디언 항목들은 접힘
	  $('.rt-content').not($(this).next('.rt-content')).slideUp();
	});
  });
  
// header search popup
jQuery(document).ready(function() {
	$(".ohc-header-search").click(function() {
		// search-box를 열 때 phone-box가 열려 있으면 닫기
		if ($(".phone-box").is(":visible")) {
			$(".phone-box").slideUp();
			$(".ohc-header-phone").removeClass("active");
		}
		// .ohc-signin 관련 박스가 열려 있으면 닫기
		if ($('.sub-toggle-menu').is(":visible")) {
			$('.sub-toggle-menu').slideUp();
		}
		$(this).toggleClass("active");
		$(".h-search-box").slideToggle(); // 검색 팝업 보이기/숨기기
	});

	$(".ohc-header-phone").click(function() {
		// phone-box를 열 때 search-box가 열려 있으면 닫기
		if ($(".h-search-box").is(":visible")) {
			$(".h-search-box").slideUp();
			$(".ohc-header-search").removeClass("active");
		}
		// .ohc-signin 관련 박스가 열려 있으면 닫기
		if ($('.sub-toggle-menu').is(":visible")) {
			$('.sub-toggle-menu').slideUp();
		}
		$(this).toggleClass("active");
		$(".phone-box").slideToggle(); // 전화 팝업 보이기/숨기기
	});

	$(".ohc-signin").click(function() {
		// .sub-toggle-menu를 열 때 다른 팝업들 닫기
		if ($(".h-search-box").is(":visible")) {
			$(".h-search-box").slideUp();
			$(".ohc-header-search").removeClass("active");
		}
		if ($(".phone-box").is(":visible")) {
			$(".phone-box").slideUp();
			$(".ohc-header-phone").removeClass("active");
		}
		// .sub-toggle-menu 보이기/숨기기
		$('.sub-toggle-menu').slideToggle();
	});

	// 외부 클릭 시 모든 팝업 닫기
	$(document).on('click', function(event) {
		if (!$(event.target).closest('.ohc-head-search,.ohc-head-phone,.sub-toggle-menu,.ohc-signin').length) {
			$(".h-search-box").slideUp(); // 검색 팝업 닫기
			$(".phone-box").slideUp(); // 전화 팝업 닫기
			$(".sub-toggle-menu").slideUp(); // 로그인 팝업 닫기
			$(".ohc-header-search").removeClass("active");
			$(".ohc-header-phone").removeClass("active");
		}
	});

	$(".xi-close").click(function() {
		$(".h-search-box").slideUp(); // 검색 팝업 닫기
		$(".phone-box").slideUp(); // 전화 팝업 닫기
		$(".sub-toggle-menu").slideUp(); // 로그인 팝업 닫기
		$(".ohc-header-search").removeClass("active");
		$(".ohc-header-phone").removeClass("active");
	});

	// ESC 키 눌렀을 때 팝업 닫기
	$(document).keydown(function(e) {
		if (e.keyCode === 27) {
			$(".h-search-box").slideUp();
			$(".phone-box").slideUp();
			$(".sub-toggle-menu").slideUp();
			$(".ohc-header-search").removeClass("active");
			$(".ohc-header-phone").removeClass("active");
		}
	});
});


// 종합검진 토글
$('.bt-worning').click(function(){
	$('#info-msg').slideToggle(500);
})

// 방문날짜 선택 토글
$('#day').click(function(){
	$('.more-date').slideToggle(500);
})

// 방문시간 선택 토글
$('#time').click(function(){
	$('.more-time').slideToggle(500);
})

// My account 버튼 토글
jQuery(document).ready(function() {
	
	$('.my-open').click(function(e) {
		e.preventDefault();
		$('.gnb').animate({ height: 'toggle' });
	});
});		

// top button scroll
jQuery(window).scroll(function(){ 
	if($(this).scrollTop() != 0){
		$('#top_btn').fadeIn();
	}else{
		$('#top_btn').fadeOut(); 
	}
});

jQuery(document).ready(function() {
	$('#top_btn').click(function() {
		$('html, body').animate({scrollTop: 0}, 800);
		return false;
	});
	//$('[title]').tooltip(); // 모든 title 속성을 갖는 요소에 툴팁을 적용합니다.
	jQuery('.titletip').attr('data-bs-toggle', 'tooltip').tooltip();
});

// 숫자 카운트 다운
jQuery(document).ready(function() {
	 // 스크롤 이벤트 리스너 등록
	 $(window).on('scroll', function() {
        // 각 카운터 요소에 대해 처리
        $('.counter').each(function() {
            // 현재 카운터 요소 가져오기
            var counter = $(this);
            
            // 카운터가 현재 화면에 보이는지 확인
            if (isElementInViewport(counter)) {
                // 현재 카운터의 목표 값 가져오기
                var target = parseInt(counter.attr('data-target'));
                
                // 현재 카운터의 현재 값 가져오기
                var currentValue = parseInt(counter.text());
                
                // 증가 애니메이션 적용
                $({ countNum: currentValue }).animate({
                    countNum: target
                }, {
                    duration: 1000,
                    easing: 'linear',
                    step: function() {
                        // 각 단계에서 숫자를 갱신하여 표시
                        counter.text(Math.floor(this.countNum));
                    },
                    complete: function() {
                        // 애니메이션이 완료된 후의 동작 (필요에 따라 추가)
                        console.log('Counter animation completed');
                    }
                });
            }
        });
    });

    // 요소가 화면에 보이는지 확인하는 함수
    function isElementInViewport(el) {
        var rect = el[0].getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    // 페이지 로드 시 초기 한 번 호출
    $(window).trigger('scroll');
});

// 인증코드 자동 입력 전환
function focusNextInput(currentInput, nextInputId) {
	var maxLength = parseInt(currentInput.getAttribute('maxlength'));
	var currentLength = currentInput.value.length;

	if (currentLength === maxLength) {
		// 현재 입력란이 최대 길이에 도달하면 다음 입력란으로 이동
		var nextInput = document.getElementById(nextInputId);

		if (nextInput) {
			nextInput.focus();
		}
	}
}

jQuery(document).ready(function () {  
	//모바일 드롭다운시 하위메뉴 활성화
	$(".dropdown-link").click(function () {		
		// 클릭된 .dropdown-link 요소의 조상 .menu-item 찾기
		var $menuItem = $(this).closest('.menu-item');

		// .menu-item 아래 .m-toggle 찾아 show 클래스 토글
		$menuItem.find('.m-toggle').toggleClass('show');

		// 클릭된 .dropdown-link 요소의 active 클래스도 토글
		$(this).toggleClass('active');

	});
});

jQuery(document).ready(function() {
    // 첫 로딩 시 초기 상태 설정
    updateToggle();

    // 창의 크기가 변경될 때마다 상태 업데이트
    $(window).on('resize', function() {
      updateToggle();
    });

    function updateToggle() {
      // 화면 크기에 따라 모바일 또는 PC 상태로 결정
      	if (window.innerWidth < 991) {
			// 모바일 화면에서는 감춤
			//$('.m-toggle').slideUp(400);
			//$('.gnb').css('display','none');		
     	} else {
			// PC 화면에서는 보여줌
			//$('.m-toggle').slideDown(400);
			$('.dropdown-link').removeClass('active');
			$('.menu-item').find('.m-toggle').removeClass('show');
			//$('.gnb').css('display','block');	
      	}
    }
});

// 메인 슬라이드 swipe
window.onload = function(){
	// main swipe animation
	var swiperAnimation = new SwiperAnimation();
	var swiper = new Swiper('.swiper-home:not(.nma-home-intro)', {
		slidesPerView: 1,
		spaceBetween: 0,
		effect:"fade",
		loop: true, 
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},
		preloadImages: false,   
		lazy: true,
		lazy: {
			loadPrevNext: true,
		},
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		paginationClickable: true,
		speed: 1000,
		autoplay: {
			delay: 5000,
			disableOnInteraction: false
		},
		on: {
		init: function () {
			swiperAnimation.init(this).animate();
		},
		slideChange: function () {
			swiperAnimation.init(this).animate();
		}
		}
	});
	// var swiper = new Swiper('.swiper-home-checkup', {
	// 	slidesPerView: 1,
	// 	spaceBetween: 0,
	// 	effect:"fade",
	// 	loop: true, 
	// 	pagination: {
	// 		el: '.swiper-pagination',
	// 		clickable: true,
	// 	},
	// 	preloadImages: false,   
	// 	lazy: true,
	// 	lazy: {
	// 		loadPrevNext: true,
	// 	},
	// 	navigation: {
	// 		nextEl: '.swiper-button-next',
	// 		prevEl: '.swiper-button-prev',
	// 	},
	// 	paginationClickable: true,
	// 	speed: 1000,
	// 	autoplay: {
	// 		delay: 5000,
	// 		disableOnInteraction: false
	// 	},
	// 	on: {
	// 	init: function () {
	// 		swiperAnimation.init(this).animate();
	// 	},
	// 	slideChange: function () {
	// 		swiperAnimation.init(this).animate();
	// 	}
	// 	}
	// });
	// main swipe animation
	var swiperAnimation = new SwiperAnimation();
	var swiper = new Swiper('.swiper-container', {
		slidesPerView: 1,
		spaceBetween: 0,
		effect:"fade",
		loop: true, 
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},
		preloadImages: false,   
		lazy: true,
		lazy: {
			loadPrevNext: true,
		},
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		paginationClickable: true,
		speed: 1000,
		 autoplay: {
		 	delay: 10000,
		 	disableOnInteraction: false
		 },
		on: {
		init: function () {
			swiperAnimation.init(this).animate();
		},
		slideChange: function () {
			swiperAnimation.init(this).animate();
		}
		}
	});

	// main swipe : test1 
	var swiper = new Swiper('.tests1', {
		slidesPerView: 4, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		pagination: {
		el: ".swiper-pagination",
		clickable: true,
		},
		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 2.3,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});

	// main swipe : doctors 
	var swiper = new Swiper('.doctors', {
		loop: true,
		spaceBetween: 10,
		slidesPerView: 3,
		//slideToClickedSlide: true,
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		pagination: {
			el: ".swiper-pagination",
			clickable: true,
		},
        // Autoplay
        autoplay: {
            delay: 5000, // Set the time between slides in milliseconds
            disableOnInteraction: false, // Autoplay continues even when the user interacts with the slider
        },
		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 2.3,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});

	// main swipe : feature-services 
	var swiper = new Swiper(".main-features-services", {
		slidesPerView: '4', // 한 슬라이드에 보여줄 갯수
		spaceBetween: 20, // 슬라이드 사이 여백
		loop: true, // 슬라이드 반복 여부
		//pagination: true, // pager 여부
		autoplay: { // 자동 슬라이드 설정 
			delay: 10000, // 시간 설정
			disableOnInteraction: true, // false로 설정하면 스와이프 후 자동 재생이 비활성화 되지 않음
		},

		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},

		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 1.3,
		spaceBetween: 15
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},	  
		1024: {
		slidesPerView: 3,
		spaceBetween: 20
			},		
		1280: {
			slidesPerView: 4,
			spaceBetween: 20
				},
		},
	});

	var swiperMatchedDoctors = new Swiper('.swiper-matched-doctors', {
		slidesPerView: 1, // 기본 슬라이드 수
		spaceBetween: 10, // 슬라이드 간 간격
		loop: true,
		pagination: {
			el: '.swiper-matched-doctors .matched-doc-swiper-pagination',
			clickable: true,
		},

		autoplay: {
			delay: 5000, // 슬라이드 전환 간격 (밀리초)
			disableOnInteraction: false, // 사용자가 슬라이드를 조작해도 자동 전환 유지
		},
		on: {
			init: function () {
				// 애니메이션이 필요하면 여기에 추가
			},
			slideChange: function () {
				// 슬라이드 변경 시 애니메이션이 필요하면 여기에 추가
			}
		}
	});

	// main swipe : location
	var swiper = new Swiper('.location', {
		//loop: true,
		spaceBetween: 10,
		slidesPerView: 4,
		//slideToClickedSlide: true,
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		pagination: {
			el: ".swiper-pagination",
			clickable: true,
		},

		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 1.3,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});

	// main swipe : Help-center
	var swiper = new Swiper('.help-center', {
		//loop: true,
		spaceBetween: 10,
		slidesPerView: 4,
		//slideToClickedSlide: true,
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		pagination: {
			el: ".swiper-pagination",
			clickable: true,
		},

		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 1.3,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});



	// main swipe : partners 
	var swiper = new Swiper('.partners', {
		slidesPerView: 4, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},
		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 1,
		spaceBetween: 0
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});
// main swipe : clinic-examination 
var swiper = new Swiper('.clinic-examination', {
	loop: true,
	spaceBetween: 10,
	slidesPerView: 3,
	slideToClickedSlide: true,
	navigation: {
		nextEl: '.swiper-button-next',
		prevEl: '.swiper-button-prev',
	},
	pagination: {
		el: ".swiper-pagination",
		clickable: true,
	},
	// Autoplay
	autoplay: {
		delay: 3000, // Set the time between slides in milliseconds
		disableOnInteraction: false, // Autoplay continues even when the user interacts with the slider
	},
	breakpoints: { //반응형
		// 화면의 넓이가 320px 이상일 때
	320: {
	slidesPerView: 2.3,
	spaceBetween: 20
		},
		// 화면의 넓이가 640px 이상일 때
	640: {
	slidesPerView: 2,
	spaceBetween: 20
		},
		// 화면의 넓이가 1024px 이상일 때	  
	1024: {
	slidesPerView: 3,
	spaceBetween: 20
		},
	}
});




	// main swipe : test1 
	var swiper = new Swiper('.health-info', {
		slidesPerView: 3, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		pagination: {
		el: ".swiper-pagination",
		clickable: true,
		},
		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 3,
		spaceBetween: 20
			},
		}
	});

	// main swipe : event 
	var swiper = new Swiper('.main-event', {
		loop: true,
		spaceBetween: 10,
		slidesPerView: 1,
		pagination: {
			el: ".swiper-pagination",
			clickable: true,
		},
        // Autoplay
        autoplay: {
            delay: 5000, // Set the time between slides in milliseconds
            disableOnInteraction: false, // Autoplay continues even when the user interacts with the slider
        },
	});

	// CLinnic swipe : healthinfo 
	var swiper = new Swiper('.healthinfo-sw', {
		speed:500, // 속도
		slidesPerView: 4, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		
	});

	var swiper = new Swiper('.sti-12', {
		speed:500, // 속도
		slidesPerView: 1, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
		},
	});
}


// main swiper arrow btn show/hide  
$( ".swiper-container" ).mouseover(function(){
	$(".swiper-button-next").show();
	$(".swiper-button-prev").show();
});
$( ".swiper-container" ).mouseleave(function(){
	$(".swiper-button-next").hide();
	$(".swiper-button-prev").hide();
});



// 검사의뢰 안내 검체채취/취급요령 선택박스 메뉴 select
$(document).ready(function() {
	$('#testreqguide').change(function() {
		var selectedValue = $(this).val(); // 선택된 값 가져오기

		// 선택된 값이 해당 요소의 ID일 때, 그 위치로 스크롤
		$('html, body').animate({
			scrollTop: $('#' + selectedValue).offset().top - 250
		}, 'slow');
	});
});

// Clicnic main


// 고객센터 클릭이벤트 추가 20240903
$(document).ready(function(){
	$(".cs-bt").click(function(e){
		var divType = $(this).data("div_type");
		var url = $(this).data("div_url");
		if (divType == "link") {
			window.location = url;
		}
		e.preventDefault(); // 링크 기본 동작 방지
		// 처음에는 active 클래스 제거
		$(".cs-bt").removeClass("active");
		// 클릭했다면 active 추가
		$(this).addClass("active");

		var contentId = $(this).parent().index() + 1;  //클릭한 메뉴의 인덱스
		$(".cs-con > div").fadeOut(); //모든 내용 숨김
		$("#con" + contentId).fadeIn(); //클릭한 메뉴의 내용만 보임
	});

	$(".btn-close").click(function(){
		var targetId = $(this).data("target");
		$("#" + targetId).fadeOut();
		
	});
	const urlParams = new URLSearchParams(window.location.search);
	const formType = urlParams.get('form'); // URL에서 'form' 파라미터 값을 가져옴
	console.log(formType);
	if (formType) {
		$(".cs-bt").removeClass("active"); // 모든 버튼의 active 클래스 제거
		$(".cs-con > div").hide(); // 모든 폼 숨김

		let targetElement; // 스크롤할 대상 요소
		let targetButton;  // 활성화할 버튼

		// formType에 맞는 폼을 표시하고 버튼 활성화
		switch (formType) {
			case 'compliment':
				targetElement = $("#con1"); // 칭찬합니다 폼
				targetButton = $(".cs-bt").eq(0); // 첫 번째 버튼
				break;
			case 'complain':
				targetElement = $("#con2"); // 불편ㆍ건의사항 폼
				targetButton = $(".cs-bt").eq(1); // 두 번째 버튼
				break;
			case 'inquiry':
				targetElement = $("#con3"); // 온라인 이용문의 폼
				targetButton = $(".cs-bt").eq(2); // 세 번째 버튼
				break;
			case 'suggestion':
				targetElement = $("#con4"); // 제안 및 개선사항 폼
				targetButton = $(".cs-bt").eq(3); // 네 번째 버튼
				break;
		}

		if (targetElement && targetButton) {
			targetElement.fadeIn().addClass("active"); // 폼 노출
			targetButton.addClass("active"); // 버튼에 active 추가
			targetElement[0].scrollIntoView({behavior: 'smooth'}); // 해당 폼으로 스크롤
		}
	}
});

// Check-Up Program 
document.addEventListener('DOMContentLoaded', function () {
	const swiper = new Swiper('.type-cols', {
	  slidesPerView: '4', // 한 번에 보이는 슬라이드 개수 자동 조절
	  spaceBetween: 24, // 슬라이드 간 간격 설정 (px)
	  pagination: {
		el: '.swiper-pagination',
		clickable: true, // 페이지네이션 클릭 활성화
	  },
	  breakpoints: { //반응형
		// 화면의 넓이가 320px 이상일 때
	320: {
	slidesPerView: 1,
	spaceBetween: 20
		},
		// 화면의 넓이가 640px 이상일 때
	640: {
	slidesPerView: 2,
	spaceBetween: 20
		},
		// 화면의 넓이가 1024px 이상일 때	  
	1024: {
	slidesPerView: 4,
	spaceBetween: 20
		},
	}
	});
});

// sub : 고객센터
document.addEventListener('DOMContentLoaded', (event) => {
	// CLinnic swipe : news 
	var swiper = new Swiper('.news', {
		slidesPerView: 4, // 한 슬라이드에 보여줄 갯수 col 4
		spaceBetween: 20, // 슬라이드 사이 여백
		slideToClickedSlide: true,
		pagination: {
		el: ".swiper-pagination",
		clickable: true,
		},
		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 3,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
	});
	
		// main swipe : clinic-selftest 
		var swiper = new Swiper('.clinic-selftest', {
			loop: true,
			spaceBetween: 10,
			slidesPerView: 3,
			slideToClickedSlide: true,
			navigation: {
				nextEl: '.swiper-button-next',
				prevEl: '.swiper-button-prev',
			},
			pagination: {
				el: ".swiper-pagination",
				clickable: true,
			},
			// Autoplay
			autoplay: {
				delay: 3000, // Set the time between slides in milliseconds
				disableOnInteraction: false, // Autoplay continues even when the user interacts with the slider
			},
			breakpoints: { //반응형
				// 화면의 넓이가 320px 이상일 때
			320: {
			slidesPerView: 2.3,
			spaceBetween: 20
				},
				// 화면의 넓이가 640px 이상일 때
			640: {
			slidesPerView: 2,
			spaceBetween: 20
				},
				// 화면의 넓이가 1024px 이상일 때	  
			1024: {
			slidesPerView: 3,
			spaceBetween: 20
				},
			}
		});

    var swiper = new Swiper('.hs', {
        //loop: true,
		spaceBetween: 10,
		slidesPerView: 4,
		//slideToClickedSlide: true,
		navigation: {
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},
		pagination: {
			el: ".swiper-pagination",
			clickable: true,
		},

		breakpoints: { //반응형
			// 화면의 넓이가 320px 이상일 때
		320: {
		slidesPerView: 1.3,
		spaceBetween: 20
			},
			// 화면의 넓이가 640px 이상일 때
		640: {
		slidesPerView: 2,
		spaceBetween: 20
			},
			// 화면의 넓이가 1024px 이상일 때	  
		1024: {
		slidesPerView: 4,
		spaceBetween: 20
			},
		}
    });
});

// 페이지 로딩 완료 시 로더 숨기기
jQuery(window).on('load', function() {
	$('#loader-container').hide();
  });

  /**
 * GTAG Google Ads Conversion Tracking
 */
  function gtag_report_conversion(url) {
	gtag('event', 'conversion', {
		'send_to': 'AW-11492718830/vCXnCNqTufsZEO7xk-gq'
	});
	// 이벤트 전파(기본 동작) 막기
	return false;
}
