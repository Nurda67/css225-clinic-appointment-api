jQuery(document).ready(function($) {

    // 공통 메시지 표시 함수
    function showMessage(message, type = 'info') {
        swal({
            title: message,
            type: 'success',
        });
    }

    $('.subscribe_form').on('submit', function(e) {
        e.preventDefault();

        var email        = $('input[name="email"]').val();
        var first_name   = $('input[name="first_name"]').val();
        var last_name    = $('input[name="last_name"]').val();
        var privacy_ok   = $('input[name="privacy-acceptance-confirm"]').is(':checked');

        // 검증
        if (!email || !first_name || !last_name || !privacy_ok) {
            showMessage(ohcSubscribeData.missing, 'warning');
            return;
        }

        // 이메일 검증
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            showMessage(ohcSubscribeData.invalid, 'error');
            return;
        }

        $.ajax({
            url: ohcSubscribeData.ajax_url,
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'subscribe_action',
                email: email,
                first_name: first_name,
                last_name: last_name,
                privacy_acceptance: privacy_ok ? 1 : 0,
                nonce: ohcSubscribeData.nonce
            },
            success: function(response) {
                console.log('AJAX Response:', response);
                if (response.success) {
                    showMessage(ohcSubscribeData.success, 'success');
                    $('input[name="email"], input[name="first_name"], input[name="mid_name"], input[name="last_name"]').val('');
                    $('input[name="privacy-acceptance-confirm"]').prop('checked', false);
                } else if(response.data.status == 'exists') {
                    showMessage(ohcSubscribeData.already, 'warning');
                } else {
                    showMessage(ohcSubscribeData.general_fail, 'error');
                }
            },
            error: function(xhr, status, error) {
                console.error('AJAX Error:', error);
                showMessage(ohcSubscribeData.error, 'error');
            }
        });
    });

    // 예시: 확인 창 사용하기
    /*
    swal({
        title: ohc_checkup_params.login_message,
        type: "warning",
        showCancelButton: true,
        confirmButtonColor: "#DD6B55",
        confirmButtonText: ohc_checkup_params.cart_btn_txt,
        cancelButtonText: ohc_checkup_params.cancel_btn_txt,
        closeOnCancel: true,
        closeOnConfirm: false
    }, function(isConfirm) {
        if (!isConfirm) return;
        window.location.href = ohc_checkup_params.login_url;
    });
    */

});
