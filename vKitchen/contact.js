// Set window.contactEmail to the approved project address before opening the dialog.
(() => {
  'use strict';
  window.contactEmail ??= '';
  const t = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  let panel;
  window.openContact = () => {
    if (!panel) createDialog();
    const address = String(window.contactEmail || '').trim();
    const valid = /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(address);
    panel.querySelector('[value="mail"]').hidden = !valid;
    panel.querySelector('.recipient').textContent = valid
      ? t('Addressed to ', '收件人 ') + address + t(' · Cc ', ' · 抄送 ') + window.contactCC
      : t('The project contact address is pending. Save your enquiry and send it once the address is available.', '项目联系邮箱尚待确认。请先保存草稿，待邮箱公布后自行发送。');
    panel.querySelector('output').textContent = '';
    panel.showModal();
  };

  function createDialog() {
    const host = document.createElement('div');
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `<style>
      :host {color-scheme:light}
      * {box-sizing:border-box}
      dialog {border:0;border-top:4px solid #224bcd; color:#132241;background:#fff;
        width:min(600px,94vw);max-width:94vw;max-height:90vh;max-height:90dvh;
        padding:clamp(20px,4vw,36px);font:16px/1.48 system-ui,sans-serif;overscroll-behavior:contain}
      dialog::backdrop {background:rgba(9,22,49,.58)}
      h2 {font:normal clamp(25px,5vw,36px)/1.18 Georgia,serif;margin:0 36px 13px 0}
      p {margin:9px 0 14px;font-size:14px;color:#46556c;overflow-wrap:anywhere}
      label {display:block;margin:12px 0 0;font-size:14px;font-weight:600}
      input,textarea {width:100%;border:1px solid #8590a2;padding:9px;font:400 16px/1.4 system-ui;color:inherit;background:white;margin-top:4px}
      textarea {resize:vertical;min-height:84px}
      .actions {display:flex;gap:9px;flex-wrap:wrap}
      button {font:600 14px/1.4 system-ui;cursor:pointer;background:#fff;color:#183075;border:1px solid #a8b4d0;padding:10px 14px}
      button:hover {background:#eaf0ff}
      button[value=mail] {background:#224bcd;color:white;border-color:#224bcd}
      .close {position:absolute;top:12px;right:12px;font:26px/1 system-ui;width:44px;height:44px;border:0;padding:0}
      :focus-visible {outline:3px solid #3264dd;outline-offset:2px}
      output {display:block;color:#1643ad;font-size:14px;margin-top:9px}
      [hidden] {display:none!important}
    </style><dialog aria-labelledby="title">
      <button class="close" aria-label="${t('Close','关闭')}">×</button>
      <h2 id="title">${t('Propose a collaboration','科研合作申请')}</h2>
      <p>${t('Tell us about your study and how you would like to use vKitchen. Please leave out participant details and clinical records.','请介绍研究设想及希望如何使用 vKitchen。请勿填写参与者信息或临床记录。')}</p>
      <form autocomplete="off">
        <label>${t('Your name','姓名')}<input name="researcher" maxlength="90" required autofocus></label>
        <label>${t('Institution or research group','机构或研究团队')}<input name="institution" maxlength="150" required></label>
        <label>${t('Contact email','联系邮箱')}<input type="email" name="email" maxlength="180" required></label>
        <label>${t('Study proposal','研究设想')}<textarea name="proposal" rows="4" maxlength="1600" required placeholder="${t('Research question, study setting, preferred version (VR or desktop) and support needed','研究问题、研究场景、希望使用的版本（VR 或桌面版）及所需支持')}"></textarea></label>
        <p class="recipient"></p>
        <p>${t('This page prepares a draft locally. Nothing is submitted here. Review and send it in your email app.','本页只在本地生成草稿，不会提交申请。请在邮件应用中核对后自行发送。')}</p>
        <div class="actions">
          <button value="mail" hidden>${t('Open email draft','打开邮件草稿')}</button>
          <button value="copy">${t('Copy enquiry','复制申请')}</button>
          <button value="save">${t('Save as text','保存为文本')}</button>
        </div>
        <output role="status"></output>
        <textarea readonly hidden aria-label="${t('Enquiry text','申请正文')}"></textarea>
      </form>
    </dialog>`;
    panel = root.querySelector('dialog');
    const form = panel.querySelector('form');
    const status = panel.querySelector('output');
    const fallback = panel.querySelector('[readonly]');
    panel.querySelector('.close').onclick = () => panel.close();
    form.oninput = () => { fallback.hidden = true; status.textContent = ''; };
    form.onsubmit = async e => {
      e.preventDefault();
      fallback.hidden = true;
      const values = Object.fromEntries([...new FormData(form)].map(([k,v]) => [k,v.trim()]));
      const missing = Object.keys(values).find(k => !values[k]);
      if (missing) {
        status.textContent = t('Please complete all fields.','请填写所有字段。');
        form.elements[missing].focus();
        return;
      }
      const subject = t('vKitchen research collaboration','vKitchen 科研合作申请') + ' — ' + values.institution;
      const body = [values.proposal, '', values.researcher, values.institution, values.email].join('\r\n');
      const text = panel.querySelector('.recipient').textContent + '\r\n' + subject + '\r\n\r\n' + body;
      switch (e.submitter?.value) {
        case 'mail':
          location.href = 'mailto:' + String(window.contactEmail).trim() + '?cc=' + encodeURIComponent(window.contactCC) + '&subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
          status.textContent = t('If your email app did not open or the draft is incomplete, copy the enquiry.','若邮件应用未打开或草稿内容不完整，请复制申请。');
          break;
        case 'save': {
          const url = URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
          const link = document.createElement('a');
          link.href = url;
          link.download = 'vKitchen-collaboration.txt';
          link.click();
          setTimeout(() => URL.revokeObjectURL(url),30000);
          status.textContent = t('Check your downloads for the draft. You still need to email it.','请在下载目录查看草稿，仍需自行发送。');
          break;
        }
        default:
          try {
            await navigator.clipboard.writeText(text);
            status.textContent = t('Copied. Paste the enquiry into an email to send it.','已复制，请粘贴到邮件中自行发送。');
          } catch {
            fallback.value = text;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
            status.textContent = t('Copy the selected text manually.','请手动复制选中的文字。');
          }
      }
    };
    document.body.append(host);
  }
})();
