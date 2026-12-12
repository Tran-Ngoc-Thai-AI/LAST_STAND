// Chọn số lượng bot (v5): nút "Tự động" + bộ chọn số − [N] + (1–9). Dùng cho hộp Tạo phòng và menu Cài đặt phòng.
export function createBotPicker(el, onChange = () => {}) {
  const auto = el.querySelector('[data-auto]'), out = el.querySelector('output');
  const max = Number(el.dataset.max) || 9;
  let value = 'auto', n = 6, disabled = false;
  const show = () => {
    auto.setAttribute('aria-pressed', value === 'auto');
    out.value = n;
    out.classList.toggle('dim', value === 'auto');
    for (const b of el.querySelectorAll('button')) b.disabled = disabled;
    el.classList.toggle('disabled', disabled);
  };
  const pick = (v) => { value = v; if (v !== 'auto') n = v; show(); onChange(value); };
  auto.addEventListener('click', () => pick('auto'));
  // Đang "Tự động": bấm − / + chuyển sang số đang hiện (chưa cộng trừ), lần sau mới đổi số.
  el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => pick(value === 'auto' ? n : Math.min(max, Math.max(1, n + Number(b.dataset.d))))));
  show();
  return {
    get value() { return value; },
    set(v) { value = v; if (v !== 'auto') n = v; show(); },
    setDisabled(d) { disabled = d; show(); },
  };
}

// Chọn cấp độ bot (v5): 3 nút Dễ | Thường | Khó (data-l = easy | normal | hard).
export function createLevelPicker(el, onChange = () => {}) {
  let value = 'normal', disabled = false;
  const btns = [...el.querySelectorAll('[data-l]')];
  const show = () => {
    for (const b of btns) { b.setAttribute('aria-pressed', b.dataset.l === value); b.disabled = disabled; }
    el.classList.toggle('disabled', disabled);
  };
  btns.forEach((b) => b.addEventListener('click', () => { value = b.dataset.l; show(); onChange(value); }));
  show();
  return {
    get value() { return value; },
    set(v) { value = v; show(); },
    setDisabled(d) { disabled = d; show(); },
  };
}
