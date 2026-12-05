/* Public bilingual copy only. Never request private case content or images here. */
(() => {
    const buttons = [...document.querySelectorAll('[data-public-lang]')];
    const form = document.querySelector('#request-form');
    const email = form.elements.email;
    const affiliation = form.elements.affiliation;
    const submit = document.querySelector('#request-submit');
    const error = document.querySelector('#request-error');
    const dialog = document.querySelector('#request-dialog');
    const requestBody = document.querySelector('#request-body');
    const requestResult = document.querySelector('#request-result');
    const openButtons = [...document.querySelectorAll('[data-request-open]')];
    const copy = {
        en: {
            heading: 'Interested in learning more?', description: 'Request access to the full case study.',
            email: 'Email address', affiliation: 'Affiliation', placeholder: 'Company / Organization / University',
            submit: 'Request access', sending: 'Sending…', sent: 'Request sent.',
            thanks: "Thanks for your interest. I'll be in touch via email.", close: 'Close',
            emailInvalid: 'Please enter a valid email address.', affiliationRequired: 'Please enter your affiliation.',
            unavailable: 'The request form is not connected yet. Please try again later.',
            failed: 'Your request could not be confirmed. Please try again.'
        },
        zh: {
            heading: '有兴趣了解更多？', description: '申请查看完整案例。',
            email: '邮箱地址', affiliation: '所属机构', placeholder: '公司 / 组织 / 大学',
            submit: '申请访问', sending: '正在发送…', sent: '申请已发送。',
            thanks: '感谢你的关注，我会通过邮件与你联系。', close: '关闭',
            emailInvalid: '请输入有效的邮箱地址。', affiliationRequired: '请输入所属机构。',
            unavailable: '申请表单尚未接通，请稍后重试。', failed: '未能确认申请已发送，请重试。'
        }
    };
    let language, sending = false, sent = false, errorKey = '', opener;
    function renderRequest() {
        const text = copy[language];
        document.querySelectorAll('[data-request-copy]').forEach(node => { node.textContent = text[node.dataset.requestCopy]; });
        affiliation.placeholder = text.placeholder;
        submit.textContent = text[sending ? 'sending' : 'submit'];
        submit.disabled = sending;
        email.readOnly = affiliation.readOnly = sending;
        form.setAttribute('aria-busy', String(sending));
        error.hidden = !errorKey;
        error.textContent = errorKey ? text[errorKey] : '';
        requestBody.hidden = sent;
        requestResult.hidden = !sent;
        dialog.setAttribute('aria-labelledby', sent ? 'request-sent' : 'request-heading');
        dialog.setAttribute('aria-describedby', sent ? 'request-thanks' : 'request-description');
        dialog.querySelector('.request-dismiss').setAttribute('aria-label', text.close);
        openButtons.forEach(button => { button.disabled = false; });
    }
    function renderLanguage() {
        language = new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en';
        document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
        document.querySelectorAll('[data-public-language]').forEach(section => { section.hidden = section.dataset.publicLanguage !== language; });
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.publicLang === language)));
        email.setCustomValidity(''); affiliation.setCustomValidity('');
        renderRequest();
    }
    form.noValidate = true;
    [email, affiliation].forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (sending) return;
        email.value = email.value.trim(); affiliation.value = affiliation.value.trim();
        email.setCustomValidity(''); affiliation.setCustomValidity('');
        if (!email.validity.valid) email.setCustomValidity(copy[language].emailInvalid);
        if (!affiliation.value) affiliation.setCustomValidity(copy[language].affiliationRequired);
        errorKey = ''; renderRequest();
        if (!form.reportValidity()) return;
        // The public Formspree form URL is configured in ardot-overview.html.
        const endpoint = document.querySelector('meta[name="ardot-request-endpoint"]').content.trim();
        if (!/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint)) {
            errorKey = 'unavailable'; renderRequest(); return;
        }
        sending = true; renderRequest();
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        try {
            const response = await fetch(endpoint, {
                method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
                credentials: 'omit', signal: controller.signal
            });
            if (!response.ok) throw new Error('Submission not accepted');
            form.reset();
            sent = true;
            renderRequest();
            if (dialog.open) document.querySelector('#request-sent').focus();
        } catch {
            errorKey = 'failed';
        } finally {
            clearTimeout(timeout); sending = false; renderRequest();
        }
    });
    openButtons.forEach(button => button.addEventListener('click', () => {
        opener = button;
        dialog.showModal();
        (sent ? document.querySelector('#request-sent') : email).focus();
    }));
    dialog.querySelectorAll('[data-request-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
        if (sent) { sent = false; renderRequest(); }
        opener?.focus({ preventScroll: true });
    });
    buttons.forEach(button => button.addEventListener('click', () => {
        const url = new URL(location.href); url.searchParams.set('lang', button.dataset.publicLang);
        history.replaceState(null, '', url); renderLanguage();
    }));
    addEventListener('popstate', renderLanguage);
    renderLanguage();
    if (location.hash === "#request-access") openButtons.find(button => !button.closest("[hidden]")).click();
})();
