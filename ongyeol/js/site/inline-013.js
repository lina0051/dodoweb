
document.addEventListener('DOMContentLoaded', function () {

  function updateEdgeCellsDOM() {
    const cells = document.querySelectorAll(
      '.main_program_wrap .flickity-slider .cell'
    );
    if (!cells.length) return;

    // 기존 edge 클래스 싹 제거
    cells.forEach(cell => {
      cell.classList.remove('is-edge-left', 'is-edge-right');
    });

    // 현재 선택된 셀 index 찾기
    let selectedIndex = -1;
    cells.forEach((cell, i) => {
      if (cell.classList.contains('is-selected')) {
        selectedIndex = i;
      }
    });
    if (selectedIndex === -1) return;

    const len = cells.length;
    // 보이는 카드가 5장 기준: 선택된 카드 기준 ±2칸을 양 끝으로 본다
    const leftIdx  = (selectedIndex - 2 + len) % len;
    const rightIdx = (selectedIndex + 2) % len;

    cells[leftIdx].classList.add('is-edge-left');
    cells[rightIdx].classList.add('is-edge-right');
  }

  // 처음 한 번 실행
  updateEdgeCellsDOM();

  // Flickity가 select 이벤트를 안 잡아도 되게
  // 일정 간격으로 상태 체크 (카드 개수 적어서 부담 거의 없음)
  setInterval(updateEdgeCellsDOM, 150);
});

/*스무스 스크롤 충돌 해결*/
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.main_tv_wrap .list').forEach(function(el){
    // Lenis 스무스 스크롤 제외
    el.setAttribute('data-lenis-prevent-wheel', 'true');   // 휠 제외
    // 터치까지 막으려면 ↓도 추가
    // el.setAttribute('data-lenis-prevent-touch', 'true');

    // 추가 안전장치: 내부 여유 스크롤 있을 땐 페이지로 이벤트 전파 막기
    el.addEventListener('wheel', function (e) {
      const atTop = el.scrollTop <= 0;
      const atBottom = Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight;
      if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) {
        e.stopPropagation();
      }
    }, { passive: true });
  });
});

