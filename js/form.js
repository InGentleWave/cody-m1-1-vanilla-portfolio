// Contact 폼: 입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
(() => {
  // 보너스: EmailJS REST API 설정 (ADR-010)
  // Public Key, 서비스 ID, 템플릿 ID는 공개돼도 됩니다. Private Key는 절대 넣지 마세요.
  // 세 값이 비어 있으면 실제 전송 없이 성공 메시지만 보여 줍니다.
  const EMAILJS_CONFIG = {
    serviceId: 'service_yjils8o',
    templateId: 'template_qdq4jzu',
    publicKey: 'sbx7cUfZcy8DPxD7J',
  };
  const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

  // 도메인 부분에 점이 있는지 확인 (예: a@b 는 실패, a@b.co 는 통과) — ADR-007
  const EMAIL_DOMAIN_PATTERN = /@[^@\s]+\.[^@\s.]+$/;

  const form = document.querySelector('#contact-form');
  const submitButton = document.querySelector('#form-submit');
  const resultBox = document.querySelector('#form-result');
  const fieldNames = ['name', 'email', 'message'];
  const inputs = {};
  const errorBoxes = {};

  fieldNames.forEach((field) => {
    inputs[field] = form.querySelector(`#${field}`);
    errorBoxes[field] = form.querySelector(`#${field}-error`);
  });

  const state = {
    errors: { name: '', email: '', message: '' },
    sendStatus: 'idle', // idle | sending | success | fail
  };

  const render = () => {
    fieldNames.forEach((field) => {
      const message = state.errors[field];
      errorBoxes[field].textContent = message;
      if (message) {
        inputs[field].classList.add('is-invalid');
      } else {
        inputs[field].classList.remove('is-invalid');
      }
      inputs[field].setAttribute('aria-invalid', String(Boolean(message)));
    });

    const isSending = state.sendStatus === 'sending';
    submitButton.disabled = isSending;
    submitButton.textContent = isSending ? '보내는 중...' : '보내기';

    const showResult = state.sendStatus === 'success' || state.sendStatus === 'fail';
    resultBox.classList.toggle('hidden', !showResult);
    resultBox.classList.toggle('is-success', state.sendStatus === 'success');
    resultBox.classList.toggle('is-fail', state.sendStatus === 'fail');
    if (state.sendStatus === 'success') {
      resultBox.textContent = '메시지가 전송되었습니다. 감사합니다!';
    } else if (state.sendStatus === 'fail') {
      resultBox.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.';
    }
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  // 칸 하나를 검사해 에러 메시지를 돌려준다 (통과하면 빈 문자열)
  const validateField = (field) => {
    const input = inputs[field];
    const value = input.value.trim();

    if (field === 'name') {
      return value ? '' : '이름을 입력해 주세요.';
    }
    if (field === 'message') {
      return value ? '' : '메시지를 입력해 주세요.';
    }
    // email
    if (!value) {
      return '이메일을 입력해 주세요.';
    }
    if (input.validity.typeMismatch || !EMAIL_DOMAIN_PATTERN.test(value)) {
      return '올바른 이메일 형식이 아닙니다. (예: name@example.com)';
    }
    return '';
  };

  const updateFieldError = (field) => {
    setState({ errors: { ...state.errors, [field]: validateField(field) } });
  };

  const isEmailJSReady = () => Object.values(EMAILJS_CONFIG).every((value) => value !== '');

  const sendEmail = async () => {
    const response = await fetch(EMAILJS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: EMAILJS_CONFIG.serviceId,
        template_id: EMAILJS_CONFIG.templateId,
        user_id: EMAILJS_CONFIG.publicKey,
        template_params: {
          name: inputs.name.value.trim(),
          email: inputs.email.value.trim(),
          message: inputs.message.value.trim(),
        },
      }),
    });
    if (!response.ok) {
      throw new Error(`EmailJS 응답 오류: ${response.status}`);
    }
  };

  // 제출: 기본 동작을 막고 전체 검사
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const errors = {};
    fieldNames.forEach((field) => {
      errors[field] = validateField(field);
    });
    const hasError = Object.values(errors).some((message) => message !== '');
    setState({ errors, sendStatus: 'idle' });

    if (hasError) {
      const firstInvalid = fieldNames.find((field) => errors[field]);
      inputs[firstInvalid].focus();
      return;
    }

    if (!isEmailJSReady()) {
      form.reset();
      setState({ sendStatus: 'success' });
      return;
    }

    setState({ sendStatus: 'sending' });
    try {
      await sendEmail();
      form.reset();
      setState({ sendStatus: 'success' });
    } catch (error) {
      console.error(error);
      setState({ sendStatus: 'fail' });
    }
  });

  // 이메일은 칸을 벗어날 때도 검사 (ADR-006)
  inputs.email.addEventListener('blur', () => {
    updateFieldError('email');
  });

  // 에러가 표시된 칸만 입력할 때마다 다시 검사
  fieldNames.forEach((field) => {
    inputs[field].addEventListener('input', () => {
      if (state.errors[field]) {
        updateFieldError(field);
      }
    });
  });

  render();
})();
