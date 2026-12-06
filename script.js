// --- Debug Mode: thêm ?debug=1 vào URL để thấy viền hotspot buttons ---
if (new URLSearchParams(location.search).get('debug') === '1') {
  document.querySelectorAll('.hotspot-btn').forEach(btn => {
    btn.style.outline = '2px solid rgba(255,80,80,0.8)';
    btn.style.background = 'rgba(255,0,0,0.12)';
  });
}

const modal = document.getElementById("bookingModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const seatMapEl = document.getElementById("seatMap");
const selectedTheaterText = document.getElementById("selectedTheaterText");
const selectedTimeText = document.getElementById("selectedTimeText");
const selectedSeatsList = document.getElementById("selectedSeatsList");
const totalPriceText = document.getElementById("totalPriceText");
const confirmBookingBtn = document.getElementById("confirmBookingBtn");
const bookingLayoutEl = document.getElementById("bookingLayout");
const bookingSuccessEl = document.getElementById("bookingSuccess");
const ticketCodeEl = document.getElementById("ticketCodeText");
const ticketDetailEl = document.getElementById("ticketSuccessDetail");
const closeSuccessBtn = document.getElementById("closeSuccessBtn");
const buyerNameInput = document.getElementById("buyerName");
const buyerPhoneInput = document.getElementById("buyerPhone");

const DEFAULT_THEATER = "CGV Aeon Mall Binh Duong Canary";
const DEFAULT_TIME = "19:30 • IMAX";

const ROWS = ["A", "B", "C", "D", "E", "F"];
const COLS = 8;
const VIP_ROWS = new Set(["C", "D", "E"]);
const OCCUPIED_SEATS = new Set(["B4", "B5", "C3", "D4", "D5", "E6"]);

const PRICE_STANDARD = 110000;
const PRICE_VIP = 150000;

let selectedSeats = new Map(); // seatId -> price

function formatVND(amount) {
  return amount.toLocaleString("en-US") + " VND";
}

function renderSeatMap() {
  if (!seatMapEl) return;
  seatMapEl.innerHTML = "";

  ROWS.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "seat-row";

    const label = document.createElement("span");
    label.className = "row-label";
    label.textContent = row;
    rowEl.appendChild(label);

    for (let col = 1; col <= COLS; col++) {
      if (col === 5) {
        const aisle = document.createElement("span");
        aisle.className = "seat-aisle";
        rowEl.appendChild(aisle);
      }

      const seatId = `${row}${col}`;
      const isVip = VIP_ROWS.has(row);
      const isOccupied = OCCUPIED_SEATS.has(seatId);
      const price = isVip ? PRICE_VIP : PRICE_STANDARD;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seat";
      btn.textContent = seatId;

      if (isVip) btn.classList.add("vip");
      if (isOccupied) {
        btn.classList.add("occupied");
        btn.disabled = true;
      } else {
        btn.addEventListener("click", () => toggleSeat(seatId, price, btn));
      }

      rowEl.appendChild(btn);
    }

    seatMapEl.appendChild(rowEl);
  });
}

function toggleSeat(seatId, price, btnEl) {
  if (selectedSeats.has(seatId)) {
    selectedSeats.delete(seatId);
    btnEl.classList.remove("selected");
  } else {
    selectedSeats.set(seatId, price);
    btnEl.classList.add("selected");
  }
  updateSummary();
}

function updateSummary() {
  if (!selectedSeatsList || !totalPriceText || !confirmBookingBtn) return;

  if (selectedSeats.size === 0) {
    selectedSeatsList.innerHTML = `<span style="color: var(--text-muted); font-size: 0.85rem;">No seats selected</span>`;
    totalPriceText.textContent = "0 VND";
    confirmBookingBtn.disabled = true;
    return;
  }

  const seats = Array.from(selectedSeats.keys());
  const total = Array.from(selectedSeats.values()).reduce((sum, p) => sum + p, 0);

  selectedSeatsList.innerHTML = seats
    .map((s) => `<span class="seat-tag-pill">${s}</span>`)
    .join("");
  totalPriceText.textContent = formatVND(total);
  confirmBookingBtn.disabled = false;
}

function syncModalShowtimeChips(time) {
  document.querySelectorAll(".modal-time-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.time === time || time.startsWith(chip.dataset.time.split(" ")[0]));
  });
}

function openModal(theater, time) {
  if (!modal) return;
  if (selectedTheaterText) selectedTheaterText.textContent = theater || DEFAULT_THEATER;
  if (selectedTimeText) selectedTimeText.textContent = time || DEFAULT_TIME;
  syncModalShowtimeChips(time || DEFAULT_TIME);

  if (bookingLayoutEl) bookingLayoutEl.style.display = "";
  if (bookingSuccessEl) bookingSuccessEl.classList.remove("show");

  selectedSeats.clear();
  renderSeatMap();
  updateSummary();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".open-booking-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const theater = btn.dataset.theater || DEFAULT_THEATER;
    const time = btn.dataset.time || DEFAULT_TIME;
    openModal(theater, time);
  });
});

document.querySelectorAll(".modal-time-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const time = chip.dataset.time;
    if (selectedTimeText) selectedTimeText.textContent = time;
    syncModalShowtimeChips(time);
  });
});

if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (closeSuccessBtn) closeSuccessBtn.addEventListener("click", closeModal);
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

if (confirmBookingBtn) {
  confirmBookingBtn.addEventListener("click", () => {
    const seats = Array.from(selectedSeats.keys()).join(", ");
    const total = totalPriceText ? totalPriceText.textContent : "0 VND";
    const theater = selectedTheaterText ? selectedTheaterText.textContent : DEFAULT_THEATER;
    const time = selectedTimeText ? selectedTimeText.textContent : DEFAULT_TIME;
    const buyerName = buyerNameInput && buyerNameInput.value.trim() ? buyerNameInput.value.trim() : "Spider-Man Fan";
    const code = "SM-" + Math.floor(100000 + Math.random() * 900000);

    if (bookingLayoutEl && bookingSuccessEl && ticketCodeEl && ticketDetailEl) {
      bookingLayoutEl.style.display = "none";
      ticketCodeEl.textContent = code;
      ticketDetailEl.innerHTML = `<strong>${buyerName}</strong> • ${theater}<br>Oct 31 • Showtime <strong>${time}</strong><br>Seats: <strong>${seats}</strong> • Total: <strong style="color: var(--gold);">${total}</strong>`;
      bookingSuccessEl.classList.add("show");
    } else {
      alert(`Booking confirmed!\n\nTicket Code: ${code}\nTheater: ${theater}\nShowtime: ${time}\nSeats: ${seats}\nTotal: ${total}`);
      closeModal();
    }
  });
}

// --- Explore Mode Timeline (Phong cách Movie-Music-Quiz Explore Mode: 3 Universe Lanes + Cast) ---
const TIMELINE_MOVIES = [
  {
    id: "sm1",
    spider: "tobey",
    actor: "Tobey Maguire",
    universe: "Earth-96283",
    year: 2002,
    releaseOrder: 1,
    storyOrder: 1,
    director: "Sam Raimi",
    duration: "121 min",
    title: "Spider-Man",
<<<<<<< HEAD
    image: "Pic_For_Trilogy/SpiderMan_1-Tobey.jpg",
    desc: "Peter Parker bị nhện biến đổi gen cắn, học được bài học 'Sức mạnh càng lớn, trách nhiệm càng cao' và đối đầu Green Goblin.",
=======
    image: "images/raw_9.png",
    desc: "Bitten by a genetically modified spider, Peter Parker learns 'With great power comes great responsibility' and faces the Green Goblin.",
>>>>>>> ea4d880 (no message)
    cast: [
      { name: "Tobey Maguire", role: "Peter Parker / Spider-Man", initials: "TM" },
      { name: "Kirsten Dunst", role: "Mary Jane Watson", initials: "KD" },
      { name: "Willem Dafoe", role: "Norman Osborn / Green Goblin", initials: "WD" },
      { name: "James Franco", role: "Harry Osborn", initials: "JF" }
    ]
  },
  {
    id: "sm2",
    spider: "tobey",
    actor: "Tobey Maguire",
    universe: "Earth-96283",
    year: 2004,
    releaseOrder: 2,
    storyOrder: 2,
    director: "Sam Raimi",
    duration: "127 min",
    title: "Spider-Man 2",
<<<<<<< HEAD
    image: "Pic_For_Trilogy/SpiderMan_2-Tobey.jpg",
    desc: "Peter giằng xé giữa cuộc sống cá nhân và sứ mệnh Người Nhện trước khi đối đầu Tiến sĩ Bạch Tuộc (Doc Ock).",
=======
    image: "images/raw_8.jpeg",
    desc: "Torn between his personal life and his duty as Spider-Man, Peter must rise to stop Doctor Octopus (Doc Ock).",
>>>>>>> ea4d880 (no message)
    cast: [
      { name: "Tobey Maguire", role: "Peter Parker / Spider-Man", initials: "TM" },
      { name: "Alfred Molina", role: "Otto Octavius / Doc Ock", initials: "AM" },
      { name: "Kirsten Dunst", role: "Mary Jane Watson", initials: "KD" },
      { name: "James Franco", role: "Harry Osborn", initials: "JF" }
    ]
  },
  {
    id: "sm3",
    spider: "tobey",
    actor: "Tobey Maguire",
    universe: "Earth-96283",
    year: 2007,
    releaseOrder: 3,
    storyOrder: 3,
    director: "Sam Raimi",
    duration: "139 min",
    title: "Spider-Man 3",
<<<<<<< HEAD
    image: "Pic_For_Trilogy/SpiderMan_3-Tobey.jpg",
    desc: "Bộ giáp cộng sinh đen Symbiote khuếch đại mặt tối của Peter khi đối mặt Sandman, New Goblin và Venom.",
=======
    image: "images/raw_3.png",
    desc: "The black Symbiote suit amplifies Peter's darker side as he confronts Sandman, New Goblin, and Venom.",
>>>>>>> ea4d880 (no message)
    cast: [
      { name: "Tobey Maguire", role: "Peter Parker / Spider-Man", initials: "TM" },
      { name: "Topher Grace", role: "Eddie Brock / Venom", initials: "TG" },
      { name: "Thomas Haden Church", role: "Flint Marko / Sandman", initials: "TC" },
      { name: "Kirsten Dunst", role: "Mary Jane Watson", initials: "KD" }
    ]
  },
  {
    id: "tasm1",
    spider: "andrew",
    actor: "Andrew Garfield",
    universe: "Earth-120703",
    year: 2012,
    releaseOrder: 4,
    storyOrder: 4,
    director: "Marc Webb",
    duration: "136 min",
    title: "The Amazing Spider-Man",
<<<<<<< HEAD
    image: "Pic_For_Trilogy/The_Amazing_SpiderMan_1-Andrew.jpg",
    desc: "Peter lần theo bí mật chiếc cặp của cha tại Oscorp, yêu Gwen Stacy và ngăn chặn Tiến sĩ Curt Connors (The Lizard).",
=======
    image: "images/raw_9.png",
    desc: "Peter uncovers secrets inside his father's briefcase at Oscorp, falls for Gwen Stacy, and stops Dr. Curt Connors (The Lizard).",
>>>>>>> ea4d880 (no message)
    cast: [
      { name: "Andrew Garfield", role: "Peter Parker / Spider-Man", initials: "AG" },
      { name: "Emma Stone", role: "Gwen Stacy", initials: "ES" },
      { name: "Rhys Ifans", role: "Dr. Curt Connors / Lizard", initials: "RI" }
    ]
  },
  {
    id: "tasm2",
    spider: "andrew",
    actor: "Andrew Garfield",
    universe: "Earth-120703",
    year: 2014,
    releaseOrder: 5,
    storyOrder: 5,
    director: "Marc Webb",
    duration: "142 min",
    title: "The Amazing Spider-Man 2",
<<<<<<< HEAD
    image: "Pic_For_Trilogy/The_Amazing_SpiderMan_2-Andrew.jpg",
    desc: "Đối đầu Electro và Green Goblin, đồng thời trải qua mất mát lớn nhất cuộc đời tại tháp đồng hồ.",
=======
    image: "images/raw_8.jpeg",
    desc: "Facing Electro and Green Goblin, Peter endures the most heartbreaking loss of his life at the clock tower.",
>>>>>>> ea4d880 (no message)
    cast: [
      { name: "Andrew Garfield", role: "Peter Parker / Spider-Man", initials: "AG" },
      { name: "Emma Stone", role: "Gwen Stacy", initials: "ES" },
      { name: "Jamie Foxx", role: "Max Dillon / Electro", initials: "JF" },
      { name: "Dane DeHaan", role: "Harry Osborn", initials: "DD" }
    ]
  },
  {
    id: "homecoming",
    spider: "tom",
    actor: "Tom Holland",
    universe: "Earth-199999 • MCU",
    year: 2017,
    releaseOrder: 6,
    storyOrder: 6,
    director: "Jon Watts",
    duration: "133 min",
    title: "Spider-Man: Homecoming",
    image: "images/raw_9.png",
    desc: "A high school student from Queens, mentored by Tony Stark, proves his worth by defeating the Vulture.",
    cast: [
      { name: "Tom Holland", role: "Peter Parker / Spider-Man", initials: "TH" },
      { name: "Robert Downey Jr.", role: "Tony Stark / Iron Man", img: "images/raw_5.jpeg" },
      { name: "Zendaya", role: "Michelle 'MJ' Jones", img: "images/raw_11.png" },
      { name: "Michael Keaton", role: "Adrian Toomes / Vulture", initials: "MK" }
    ]
  },
  {
    id: "ffh",
    spider: "tom",
    actor: "Tom Holland",
    universe: "Earth-199999 • MCU",
    year: 2019,
    releaseOrder: 7,
    storyOrder: 7,
    director: "Jon Watts",
    duration: "129 min",
    title: "Spider-Man: Far From Home",
    image: "images/raw_8.jpeg",
    desc: "A European school trip turns into a battle against Mysterio's illusions and ends with his secret identity exposed.",
    cast: [
      { name: "Tom Holland", role: "Peter Parker / Spider-Man", initials: "TH" },
      { name: "Jake Gyllenhaal", role: "Quentin Beck / Mysterio", img: "images/raw_12.jpeg" },
      { name: "Zendaya", role: "Michelle 'MJ' Jones", img: "images/raw_11.png" }
    ]
  },
  {
    id: "nwh",
    spider: "tom",
    actor: "3 Spider-Men",
    universe: "Multiverse • NWH",
    year: 2021,
    releaseOrder: 8,
    storyOrder: 8,
    director: "Jon Watts",
    duration: "148 min",
    isConvergence: true,
    title: "Spider-Man: No Way Home",
    image: "images/raw_10.png",
    desc: "All three Spider-Men (Tobey, Andrew, Tom) unite at the Statue of Liberty to save the Multiverse.",
    cast: [
      { name: "Tom Holland", role: "Peter Parker (MCU)", initials: "TH" },
      { name: "Tobey Maguire", role: "Peter Parker (Earth-96283)", initials: "TM" },
      { name: "Andrew Garfield", role: "Peter Parker (Earth-120703)", initials: "AG" },
      { name: "Benedict Cumberbatch", role: "Doctor Strange", img: "images/raw_7.png" },
      { name: "Zendaya", role: "Michelle 'MJ' Jones", img: "images/raw_11.png" }
    ]
  },
  {
    id: "bnd",
    spider: "tom",
    actor: "Tom Holland",
    universe: "Earth-199999 • MCU",
    year: 2026,
    releaseOrder: 9,
    storyOrder: 9,
    director: "Destin Daniel Cretton",
    duration: "Special Cut",
    title: "Spider-Man: Brand New Day",
    image: "images/raw_3.png",
    desc: "A solitary yet resilient new beginning for Peter Parker in his classic red-and-blue suit.",
    cast: [
      { name: "Tom Holland", role: "Peter Parker / Spider-Man", initials: "TH" },
      { name: "Zendaya", role: "Michelle 'MJ' Jones", img: "images/raw_11.png" },
      { name: "Mark Ruffalo", role: "Bruce Banner / Hulk", img: "images/raw_2.png" },
      { name: "Sadie Sink", role: "Mystery Character", img: "images/raw_6.png" }
    ]
  },
  {
    id: "into-sv",
    spider: "miles",
    actor: "Miles Morales",
    universe: "Earth-1610B",
    year: 2018,
    releaseOrder: 6.5,
    storyOrder: 9.1,
    director: "Bob Persichetti, Peter Ramsey & Rodney Rothman",
    duration: "117 phút",
    title: "Spider-Man: Into the Spider-Verse",
    image: "images/miles-into-sv.jpg",
    desc: "Cậu thiếu niên Miles Morales bị nhện phóng xạ cắn và hợp lực cùng các Người Nhện từ nhiều vũ trụ để ngăn chặn cỗ máy gia tốc của Kingpin.",
    cast: [
      { name: "Shameik Moore", role: "Miles Morales / Spider-Man", initials: "SM" },
      { name: "Jake Johnson", role: "Peter B. Parker", initials: "JJ" },
      { name: "Hailee Steinfeld", role: "Gwen Stacy / Spider-Gwen", initials: "HS" }
    ]
  },
  {
    id: "across-sv",
    spider: "miles",
    actor: "Miles Morales",
    universe: "Earth-1610B",
    year: 2023,
    releaseOrder: 8.5,
    storyOrder: 9.2,
    director: "Joaquim Dos Santos, Kemp Powers & Justin K. Thompson",
    duration: "140 phút",
    title: "Spider-Man: Across the Spider-Verse",
    image: "images/miles-across-sv.jpg",
    desc: "Miles Morales du hành qua Đa vũ trụ cùng Gwen Stacy, đối đầu Hội Nhện của Miguel O'Hara để bảo vệ định mệnh gia đình mình.",
    cast: [
      { name: "Shameik Moore", role: "Miles Morales / Spider-Man", initials: "SM" },
      { name: "Hailee Steinfeld", role: "Gwen Stacy / Spider-Gwen", initials: "HS" },
      { name: "Oscar Isaac", role: "Miguel O'Hara / Spider-Man 2099", initials: "OI" }
    ]
  },
  {
    id: "spider-noir",
    spider: "upcoming",
    actor: "Sony Spider-Verse Live-Action",
    universe: "Ngoại truyện / Standalone",
    year: 2026,
    releaseOrder: 10,
    storyOrder: 10,
    director: "Oren Uziel • Phil Lord & Chris Miller",
    duration: "Series 8 tập",
    title: "Spider-Noir (Live-Action)",
    image: "images/upcoming-spider-noir.jpg",
    desc: "Thuộc nhánh Sony Spider-Verse Live-Action: Nicolas Cage vào vai thám tử tư Peter Parker tại New York thập niên 1930 (Prime Video / MGM+).",
    cast: [
      { name: "Nicolas Cage", role: "Ben Reilly / Spider-Noir", initials: "NC" },
      { name: "Lamorne Morris", role: "Robbie Robertson", initials: "LM" },
      { name: "Brendan Gleeson", role: "Silvermane", initials: "BG" }
    ]
  },
  {
    id: "yfn-sm-s2",
    spider: "upcoming",
    actor: "Marvel Animation • MCU Multiverse",
    universe: "Nhánh Đa Vũ Trụ MCU",
    year: 2027,
    releaseOrder: 11,
    storyOrder: 11,
    director: "Jeff Trammell",
    duration: "13/01/2027 • Disney+",
    title: "Your Friendly Neighborhood Spider-Man (Mùa 2)",
    image: "images/upcoming-friendly-neighborhood.png",
    desc: "Thuộc nhánh hoạt hình Đa vũ trụ MCU: tiếp nối hành trình Peter Parker thời niên thiếu ở dòng thời gian Norman Osborn làm cố vấn.",
    cast: [
      { name: "Hudson Thames", role: "Peter Parker / Spider-Man", initials: "HT" },
      { name: "Colman Domingo", role: "Norman Osborn", initials: "CD" }
    ]
  },
  {
    id: "beyond-sv",
    spider: "upcoming",
    actor: "Spider-Verse Animated Trilogy",
    universe: "Phần 3 (Kết thúc Trilogy)",
    year: 2027,
    releaseOrder: 12,
    storyOrder: 12,
    director: "Bob Persichetti & Justin K. Thompson",
    duration: "18/06/2027 • IMAX",
    title: "Spider-Man: Beyond the Spider-Verse",
    image: "images/upcoming-beyond-spiderverse.jpg",
    desc: "Hồi kết của Spider-Verse Animated Trilogy (sau Into & Across): Miles Morales kẹt tại Earth-42 đối mặt Prowler và giải cứu cha mình.",
    cast: [
      { name: "Shameik Moore", role: "Miles Morales", initials: "SM" },
      { name: "Hailee Steinfeld", role: "Gwen Stacy", initials: "HS" },
      { name: "Oscar Isaac", role: "Miguel O'Hara", initials: "OI" }
    ]
  },
  {
    id: "secret-wars",
    spider: "upcoming",
    actor: "MCU New Trilogy & Multiverse",
    universe: "MCU Phase 6 Crossover",
    year: 2027,
    releaseOrder: 13,
    storyOrder: 13,
    director: "Anthony & Joe Russo",
    duration: "17/12/2027 • Rạp",
    title: "Avengers: Secret Wars",
    image: "images/upcoming-secret-wars.jpg",
    desc: "Thuộc mạch truyện MCU New Trilogy & Đa vũ trụ: đại sự kiện hội tụ tiếp nối No Way Home và Brand New Day.",
    cast: [
      { name: "Tom Holland", role: "Peter Parker / Spider-Man", initials: "TH" },
      { name: "Robert Downey Jr.", role: "Doctor Doom", initials: "RD" }
    ]
  }
];

const UNIVERSE_LANES = [
  { key: "tobey", earth: "Earth-96283", label: "Tobey Maguire" },
  { key: "andrew", earth: "Earth-120703", label: "Andrew Garfield" },
  { key: "tom", earth: "Earth-199999 • MCU", label: "Tom Holland" },
  { key: "miles", earth: "Earth-1610B • Spider-Verse", label: "Miles Morales" },
  { key: "upcoming", earth: "2026–2027", label: "Upcoming Slate" }
];

const storylineModal = document.getElementById("storylineModal");
const closeStorylineBtn = document.getElementById("closeStorylineBtn");
const storylineLanesEl = document.getElementById("storylineLanes");
const storylineCanvas = document.getElementById("storylineCanvas");
const storyDetailUniverse = document.getElementById("storyDetailUniverse");
const storyDetailMeta = document.getElementById("storyDetailMeta");
const storyDetailTitle = document.getElementById("storyDetailTitle");
const storyDetailDesc = document.getElementById("storyDetailDesc");
const storyDetailCast = document.getElementById("storyDetailCast");
const storyZoomInBtn = document.getElementById("storyZoomInBtn");
const storyZoomOutBtn = document.getElementById("storyZoomOutBtn");
const storyZoomResetBtn = document.getElementById("storyZoomResetBtn");
const storyPrevBtn = document.getElementById("storyPrevBtn");
const storyNextBtn = document.getElementById("storyNextBtn");

let storyZoom = 1;
let currentSpiderFilter = "all";
let currentStoryOrder = "release";
let activeTimelineMovieId = "sm1";

function getFilteredSortedMovies() {
  const filtered =
    currentSpiderFilter === "all"
      ? TIMELINE_MOVIES.filter((m) => m.spider !== "upcoming")
      : currentSpiderFilter === "upcoming"
        ? TIMELINE_MOVIES.filter((m) => m.spider === "upcoming")
        : currentSpiderFilter === "miles"
          ? TIMELINE_MOVIES.filter((m) => m.spider === "miles" || m.id === "beyond-sv")
          : TIMELINE_MOVIES.filter((m) => m.spider === currentSpiderFilter || m.id === "nwh");

  return [...filtered].sort((a, b) =>
    currentStoryOrder === "release" ? a.releaseOrder - b.releaseOrder : a.storyOrder - b.storyOrder
  );
}

function updateStoryDetail(movie) {
  if (!movie) return;
  if (storyDetailUniverse) storyDetailUniverse.textContent = `${movie.year} • ${movie.actor} (${movie.universe})`;
  if (storyDetailMeta) storyDetailMeta.textContent = `Director: ${movie.director} • ${movie.duration}`;
  if (storyDetailTitle) storyDetailTitle.textContent = movie.title;
  if (storyDetailDesc) storyDetailDesc.textContent = movie.desc;
  if (storyDetailCast) {
    storyDetailCast.innerHTML = (movie.cast || [])
      .map((c) => {
        const avatar = c.img
          ? `<img src="${c.img}" alt="${c.name}" />`
          : `<span class="cast-pill-avatar">${c.initials || "SP"}</span>`;
        return `<div class="cast-pill">${avatar}<div><span class="cast-pill-name">${c.name}</span> <span class="cast-pill-role">• ${c.role}</span></div></div>`;
      })
      .join("");
  }
}

function renderStoryline() {
  if (!storylineLanesEl) return;
  const list = getFilteredSortedMovies();
  if (!list.some((m) => m.id === activeTimelineMovieId) && list.length > 0) {
    activeTimelineMovieId = list[0].id;
  }

  storylineLanesEl.innerHTML = "";
  let stepCounter = 0;

  if (currentStoryOrder === "story" && currentSpiderFilter === "all") {
    const laneEl = document.createElement("div");
    laneEl.className = "universe-lane lane-story";

    const labelEl = document.createElement("div");
    labelEl.className = "lane-label";
    labelEl.innerHTML = `<span class="lane-label-earth">MULTIVERSE</span><h5>STORY ORDER</h5>`;
    laneEl.appendChild(labelEl);

    const nodesWrap = document.createElement("div");
    nodesWrap.className = "lane-nodes";

    list.forEach((movie) => {
      stepCounter += 1;
      const isActive = movie.id === activeTimelineMovieId;
      const node = document.createElement("div");
      node.className = `explore-node ${isActive ? "active" : ""} ${movie.isConvergence ? "is-convergence" : ""}`;
      node.innerHTML = `
        <span class="explore-node-step">${stepCounter}</span>
        <span class="explore-node-tag">${movie.isConvergence ? "MULTIVERSE" : `${movie.actor.split(" ")[0].toUpperCase()} • ${movie.year}`}</span>
        <img src="${movie.image}" alt="${movie.title}" />
        <div class="explore-node-body">
          <span class="explore-node-year">${movie.year} • ${movie.duration}</span>
          <div class="explore-node-title">${movie.title}</div>
        </div>
      `;
      node.addEventListener("click", () => {
        activeTimelineMovieId = movie.id;
        renderStoryline();
        updateStoryDetail(movie);
      });
      nodesWrap.appendChild(node);
    });

    laneEl.appendChild(nodesWrap);
    storylineLanesEl.appendChild(laneEl);
  } else {
    const lanesToRender =
      currentSpiderFilter === "all"
        ? UNIVERSE_LANES
        : UNIVERSE_LANES.filter((l) => l.key === currentSpiderFilter);

    lanesToRender.forEach((lane) => {
      const laneMovies = list.filter((m) =>
        currentSpiderFilter === "all" ? m.spider === lane.key : true
      );
      if (laneMovies.length === 0) return;

      const laneEl = document.createElement("div");
      laneEl.className = `universe-lane lane-${lane.key}`;

      const labelEl = document.createElement("div");
      labelEl.className = "lane-label";
      labelEl.innerHTML = `<span class="lane-label-earth">${lane.earth}</span><h5>${lane.label}</h5>`;
      laneEl.appendChild(labelEl);

      const nodesWrap = document.createElement("div");
      nodesWrap.className = "lane-nodes";

      laneMovies.forEach((movie) => {
        stepCounter += 1;
        const isActive = movie.id === activeTimelineMovieId;
        const node = document.createElement("div");
        node.className = `explore-node ${isActive ? "active" : ""} ${movie.isConvergence ? "is-convergence" : ""}`;
        node.innerHTML = `
        <span class="explore-node-step">${stepCounter}</span>
        <span class="explore-node-tag">${movie.isConvergence ? "MULTIVERSE" : movie.year}</span>
        <img src="${movie.image}" alt="${movie.title}" />
        <div class="explore-node-body">
          <span class="explore-node-year">${movie.year} • ${movie.duration}</span>
          <div class="explore-node-title">${movie.title}</div>
        </div>
      `;
        node.addEventListener("click", () => {
          activeTimelineMovieId = movie.id;
          renderStoryline();
          updateStoryDetail(movie);
        });
        nodesWrap.appendChild(node);
      });

      laneEl.appendChild(nodesWrap);
      storylineLanesEl.appendChild(laneEl);
    });
  }

      const activeMovie = list.find((m) => m.id === activeTimelineMovieId) || list[0];
      if (activeMovie) updateStoryDetail(activeMovie);

      const activeNodeEl = storylineLanesEl.querySelector(".explore-node.active");
      if (activeNodeEl) {
        activeNodeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    }

document.querySelectorAll(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        currentSpiderFilter = chip.dataset.spider;
        renderStoryline();
      });
    });

    document.querySelectorAll("[data-story-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-story-order]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentStoryOrder = btn.dataset.storyOrder;
        renderStoryline();
      });
    });

    function moveTimelineSelection(dir) {
      const list = getFilteredSortedMovies();
      const idx = list.findIndex((m) => m.id === activeTimelineMovieId);
      const nextIdx = Math.max(0, Math.min(list.length - 1, idx + dir));
      activeTimelineMovieId = list[nextIdx].id;
      renderStoryline();
      storylineCanvas.scrollBy({ left: dir * 220, behavior: "smooth" });
    }

    if (storyPrevBtn) storyPrevBtn.addEventListener("click", () => moveTimelineSelection(-1));
    if (storyNextBtn) storyNextBtn.addEventListener("click", () => moveTimelineSelection(1));

    function openStorylineModal() {
      if (!storylineModal) return;
      renderStoryline();
      storyZoom = 1;
      if (storylineLanesEl) storylineLanesEl.style.transform = "scale(1)";
      if (storyZoomResetBtn) storyZoomResetBtn.textContent = "100%";
      storylineModal.classList.add("open");
      storylineModal.setAttribute("aria-hidden", "false");
    }

    function closeStorylineModal() {
      if (!storylineModal) return;
      storylineModal.classList.remove("open");
      storylineModal.setAttribute("aria-hidden", "true");
    }

    document.querySelectorAll(".open-storyline-btn").forEach((btn) => {
      btn.addEventListener("click", openStorylineModal);
    });

    if (closeStorylineBtn) closeStorylineBtn.addEventListener("click", closeStorylineModal);
    if (storylineModal) {
      storylineModal.addEventListener("click", (e) => {
        if (e.target === storylineModal) closeStorylineModal();
      });
    }

    if (storyZoomInBtn) {
      storyZoomInBtn.addEventListener("click", () => {
        storyZoom = Math.min(1.25, +(storyZoom + 0.1).toFixed(1));
        if (storylineLanesEl) storylineLanesEl.style.transform = `scale(${storyZoom})`;
        if (storyZoomResetBtn) storyZoomResetBtn.textContent = `${Math.round(storyZoom * 100)}%`;
      });
    }

    if (storyZoomOutBtn) {
      storyZoomOutBtn.addEventListener("click", () => {
        storyZoom = Math.max(0.7, +(storyZoom - 0.1).toFixed(1));
        if (storylineLanesEl) storylineLanesEl.style.transform = `scale(${storyZoom})`;
        if (storyZoomResetBtn) storyZoomResetBtn.textContent = `${Math.round(storyZoom * 100)}%`;
      });
    }

    if (storyZoomResetBtn) {
      storyZoomResetBtn.addEventListener("click", () => {
        storyZoom = 1;
        if (storylineLanesEl) storylineLanesEl.style.transform = "scale(1)";
        storyZoomResetBtn.textContent = "100%";
      });
    }

    let isStoryDragging = false;
    let storyStartX = 0;
    let storyScrollLeft = 0;

    if (storylineCanvas) {
      storylineCanvas.addEventListener("mousedown", (e) => {
        isStoryDragging = true;
        storyStartX = e.pageX - storylineCanvas.offsetLeft;
        storyScrollLeft = storylineCanvas.scrollLeft;
      });

      window.addEventListener("mouseup", () => {
        isStoryDragging = false;
      });

      storylineCanvas.addEventListener("mousemove", (e) => {
        if (!isStoryDragging) return;
        e.preventDefault();
        const x = e.pageX - storylineCanvas.offsetLeft;
        storylineCanvas.scrollLeft = storyScrollLeft - (x - storyStartX);
      });

      storylineCanvas.addEventListener("wheel", (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        storyZoom = Math.min(1.25, Math.max(0.7, +(storyZoom + delta).toFixed(1)));
        if (storylineLanesEl) storylineLanesEl.style.transform = `scale(${storyZoom})`;
        if (storyZoomResetBtn) storyZoomResetBtn.textContent = `${Math.round(storyZoom * 100)}%`;
      }, { passive: false });
    }

    // Auto-render inline timeline on trilogy.html when #storylineLanes exists without modal
    if (storylineLanesEl && !storylineModal) {
      renderStoryline();
    }


/* =========================================================
   ADDITIONS — Hamburger Menu, Back to Top, Cast Filter
   ========================================================= */

// ---- Hamburger Menu ----
(function initHamburger() {
  const btn = document.getElementById('hamburgerBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
  });

  // Đóng drawer khi click ra ngoài
  document.addEventListener('click', (e) => {
    if (!btn.contains(e.target) && !drawer.contains(e.target)) {
      drawer.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });

  // Đóng drawer khi click vào link/button bên trong
  drawer.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', () => {
      drawer.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
})();

// ---- Back to Top Button ----
(function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ---- Cast Filter (cast.html) ----
(function initCastFilter() {
  const filterChips = document.querySelectorAll('[data-cast-filter]');
  const castCards = document.querySelectorAll('[data-cast-film]');
  if (!filterChips.length || !castCards.length) return;

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const filter = chip.dataset.castFilter;
      castCards.forEach(card => {
        const films = card.dataset.castFilm || '';
        if (filter === 'all' || films.includes(filter)) {
          card.style.display = '';
          card.classList.add('is-visible');
          card.style.animation = 'fadeInUp 0.3s ease both';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
})();


// =========================================================
// CUSTOM CANVAS NAV — Thay thế native scrollbars
// =========================================================
(function initCanvasNav() {
  const canvas   = document.getElementById('storylineCanvas');
  const wrap     = document.getElementById('storylineCanvasWrap');
  const thumb    = document.getElementById('canvasProgressThumb');
  const track    = document.getElementById('canvasProgressTrack');
  const btnLeft  = document.getElementById('canvasNavLeft');
  const btnRight = document.getElementById('canvasNavRight');
  const btnUp    = document.getElementById('canvasNavUp');
  const btnDown  = document.getElementById('canvasNavDown');
  const hint     = document.getElementById('canvasDragHint');

  if (!canvas) return;

  const STEP_X = 220;
  const STEP_Y = 160;

  /* ---- Update progress thumb ---- */
  function updateProgress() {
    if (!thumb || !track) return;
    const maxScroll = canvas.scrollWidth - canvas.clientWidth;
    if (maxScroll <= 0) { thumb.style.width = '100%'; thumb.style.left = '0'; return; }
    const ratio     = canvas.clientWidth / canvas.scrollWidth;
    const thumbW    = Math.max(ratio * track.clientWidth, 32);
    const thumbLeft = (canvas.scrollLeft / maxScroll) * (track.clientWidth - thumbW);
    thumb.style.width = thumbW + 'px';
    thumb.style.left  = thumbLeft + 'px';

    // Cập nhật trạng thái nút ← →
    if (btnLeft)  btnLeft.disabled  = canvas.scrollLeft <= 0;
    if (btnRight) btnRight.disabled = canvas.scrollLeft >= maxScroll - 1;

    const maxScrollY = canvas.scrollHeight - canvas.clientHeight;
    if (btnUp)   btnUp.disabled   = canvas.scrollTop <= 0;
    if (btnDown) btnDown.disabled = canvas.scrollTop >= maxScrollY - 1;

    // Ẩn up/down nếu không cần scroll dọc
    const needsY = canvas.scrollHeight > canvas.clientHeight + 10;
    if (btnUp)   btnUp.style.display   = needsY ? '' : 'none';
    if (btnDown) btnDown.style.display = needsY ? '' : 'none';
  }

  canvas.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* ---- Arrow buttons ---- */
  if (btnLeft)  btnLeft.addEventListener('click',  () => { canvas.scrollBy({ left: -STEP_X, behavior: 'smooth' }); });
  if (btnRight) btnRight.addEventListener('click', () => { canvas.scrollBy({ left:  STEP_X, behavior: 'smooth' }); });
  if (btnUp)    btnUp.addEventListener('click',    () => { canvas.scrollBy({ top: -STEP_Y, behavior: 'smooth' }); });
  if (btnDown)  btnDown.addEventListener('click',  () => { canvas.scrollBy({ top:  STEP_Y, behavior: 'smooth' }); });

  /* ---- Drag hint: ẩn sau lần đầu kéo ---- */
  let hintHidden = false;
  canvas.addEventListener('mousedown', () => {
    if (wrap) wrap.classList.add('dragging');
    if (!hintHidden && hint) {
      hint.style.transition = 'opacity 0.5s';
      hint.style.opacity = '0';
      setTimeout(() => { if (hint) hint.style.display = 'none'; }, 500);
      hintHidden = true;
    }
  });
  document.addEventListener('mouseup', () => {
    if (wrap) wrap.classList.remove('dragging');
  });

  /* ---- Click trên progress track để seek ---- */
  if (track) {
    track.addEventListener('click', (e) => {
      const rect   = track.getBoundingClientRect();
      const ratio  = (e.clientX - rect.left) / rect.width;
      const maxScroll = canvas.scrollWidth - canvas.clientWidth;
      canvas.scrollTo({ left: ratio * maxScroll, behavior: 'smooth' });
    });
  }

  /* ---- Khởi tạo lần đầu (delay để DOM render xong) ---- */
  setTimeout(updateProgress, 400);
  /* Cũng update khi storyline render xong */
  const observer = new MutationObserver(updateProgress);
  const lanes = document.getElementById('storylineLanes');
  if (lanes) observer.observe(lanes, { childList: true, subtree: false });
})();

// =========================================================
// SCROLL REVEAL — Hiệu ứng xuất hiện mượt khi cuộn trang
// =========================================================
(function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.event-banner-stage, .spiderpeople-inner, .footer-inner, .section-head, .timeline-inline-card, .movie-feature, .cast-card, .theater-card'
  );
  if (!targets.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const staggerCounters = new Map();

  targets.forEach((el) => {
    el.classList.add('reveal-on-scroll');
    if (el.classList.contains('cast-card')) {
      const parent = el.parentElement || document.body;
      const idx = staggerCounters.get(parent) || 0;
      staggerCounters.set(parent, idx + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(idx % 6, 5) * 65}ms`);
    }
  });

  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => io.observe(el));
})();

// =========================================================
// PC SCROLL DEPTH — Hiệu ứng chiều sâu nhẹ khi cuộn trên PC
// =========================================================
(function initPcScrollDepth() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const heroImg = document.querySelector('.hero-bg-img');
  if (!heroImg) return;

  let ticking = false;
  function updateParallax() {
    ticking = false;
    if (window.innerWidth <= 820) {
      heroImg.style.transform = '';
      return;
    }
    const y = window.scrollY;
    if (y < 900) {
      heroImg.style.transform = `translateY(${Math.round(y * 0.12)}px)`;
    }
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
})();
