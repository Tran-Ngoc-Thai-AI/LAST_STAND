async () => { // v8 trên link thật (không TEST_MODE): tạo phòng Dinh Thự bằng giao diện, chọn phe, vào ván, đọc HUD
  const $ = (q) => document.querySelector(q), s = (ms) => new Promise((r) => setTimeout(r, ms));
  const until = async (f, ms = 30000) => { for (const t = performance.now(); performance.now() - t < ms;) { const v = f(); if (v) return v; await s(100); } throw new Error('quá hạn: ' + f); };
  const dead = () => $('#hud-top')?.textContent;
  await until(() => document.querySelectorAll('#rooms li').length);
  $('#name').value = 'KiemTra'; $('#name').dispatchEvent(new Event('input', { bubbles: true })); $('#name').dispatchEvent(new Event('change', { bubbles: true }));
  $('#btn-create').click(); await until(() => $('#dlg-create').open);
  const maps = [...document.querySelectorAll('#map-list > *')], names = maps.map((m) => m.textContent.trim());
  const pick = maps.find((m) => /Dinh Thự/.test(m.textContent)); (pick.querySelector('input') ?? pick).click();
  const nameIn = $('#dlg-create input[name="name"]'); if (nameIn && !nameIn.value) nameIn.value = 'Kiem tra v8';
  $('#create-ok').click(); await until(() => $('#dlg-team').open);
  const teams = [...document.querySelectorAll('#team-list button')].map((b) => b.textContent);
  document.querySelector('#team-list [data-t="sol"]').click(); document.querySelectorAll('#team-colors button')[1].click(); await s(200); $('#team-ok').click();
  await until(() => /Ván \d/.test($('#sg-round')?.textContent ?? ''), 60000); await s(4000);
  return { maps: names, teams, top: dead(), civ: $('#sg-civ').textContent, round: $('#sg-round').textContent, sol: $('#sg-sol').textContent, hp: $('#hp').textContent, weapon: $('#wname').textContent };
}
