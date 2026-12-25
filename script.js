// بيانات تدريبية قابلة للتعديل حسب المساقات والمحاضرين الفعليين.
const courses = [
  { id: "MIS231", name: "برمجة صفحات الويب", description: "MIS 231" },
  { id: "MIS232", name: "قواعد البيانات", description: "MIS 232" },
  { id: "MIS311", name: "تحليل وتصميم النظم", description: "MIS 311" }
];

const instructors = [
  { id: "ahmad", name: "أحمد علي", courseId: "MIS231", days: ["2027-01-10", "2027-01-11"] },
  { id: "sara", name: "سارة محمد", courseId: "MIS231", days: ["2027-01-11", "2027-01-12"] },
  { id: "mohammed", name: "محمد حسن", courseId: "MIS232", days: ["2027-01-10", "2027-01-12"] },
  { id: "rana", name: "رنا خالد", courseId: "MIS311", days: ["2027-01-11", "2027-01-13"] }
];

const STORAGE_KEY = "finalProjectAppointmentBookings";
const state = { course: null, instructor: null, day: null, slot: null };

const $ = (id) => document.getElementById(id);
const stages = ["course", "instructor", "day", "slot", "booking", "success"];

function showStage(name) {
  stages.forEach(stage => $(`${stage}-stage`).classList.toggle("hidden", stage !== name));
  document.querySelectorAll(".step").forEach(step => {
    step.classList.toggle("active", Number(step.dataset.step) <= Math.min(stages.indexOf(name) + 1, 4));
  });
}

function readBookings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function renderCourses() {
  $("course-list").innerHTML = "";
  courses.forEach(course => {
    const button = document.createElement("button");
    button.className = "choice-card";
    button.innerHTML = `<strong>${course.name}</strong><small>${course.description}</small>`;
    button.addEventListener("click", () => {
      state.course = course;
      $("selected-course-label").textContent = `المساق المحدد: ${course.name}`;
      renderInstructors();
      showStage("instructor");
    });
    $("course-list").appendChild(button);
  });
}

function renderInstructors() {
  $("instructor-list").innerHTML = "";
  instructors.filter(item => item.courseId === state.course.id).forEach(instructor => {
    const button = document.createElement("button");
    button.className = "choice-card";
    button.innerHTML = `<strong>${instructor.name}</strong><small>محاضر المساق المحدد</small>`;
    button.addEventListener("click", () => {
      state.instructor = instructor;
      $("selected-instructor-label").textContent = `المحاضر: ${instructor.name}`;
      renderDays();
      showStage("day");
    });
    $("instructor-list").appendChild(button);
  });
}

function formatDay(day) {
  return new Intl.DateTimeFormat("ar", { weekday:"long", year:"numeric", month:"long", day:"numeric" })
    .format(new Date(`${day}T12:00:00`));
}

function renderDays() {
  $("day-list").innerHTML = "";
  state.instructor.days.forEach(day => {
    const button = document.createElement("button");
    button.className = "choice-card";
    button.innerHTML = `<strong>${formatDay(day)}</strong><small>عرض الفترات المتاحة</small>`;
    button.addEventListener("click", () => {
      state.day = day;
      $("selected-day-label").textContent = `${state.course.name} · ${state.instructor.name} · ${formatDay(day)}`;
      renderSlots();
      showStage("slot");
    });
    $("day-list").appendChild(button);
  });
}

function minutesToTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2,"0")}:${String(minutes % 60).padStart(2,"0")}`;
}

function renderSlots() {
  const container = $("slot-list");
  container.innerHTML = "";
  const bookings = readBookings();
  for (let start = 8 * 60; start < 15 * 60; start += 20) {
    if (start === 11 * 60) {
      const breakItem = document.createElement("div");
      breakItem.className = "break-slot";
      breakItem.textContent = "استراحة من 11:00 إلى 12:00";
      container.appendChild(breakItem);
      start = 12 * 60;
    }
    const end = start + 20;
    const time = `${minutesToTime(start)} - ${minutesToTime(end)}`;
    const isBooked = bookings.some(item =>
      item.instructorId === state.instructor.id && item.day === state.day && item.time === time
    );
    const button = document.createElement("button");
    button.className = "slot";
    button.textContent = isBooked ? `${time} · محجوز` : time;
    button.disabled = isBooked;
    button.addEventListener("click", () => {
      state.slot = time;
      $("booking-summary").textContent = `${state.course.name} | ${state.instructor.name} | ${formatDay(state.day)} | ${time}`;
      $("form-message").textContent = "";
      $("booking-form").reset();
      clearErrors();
      showStage("booking");
    });
    container.appendChild(button);
  }
}

function clearErrors() {
  ["name-error","id-error","email-error","title-error"].forEach(id => $(id).textContent = "");
}

function validateForm() {
  clearErrors();
  const name = $("student-name").value.trim().replace(/\s+/g, " ");
  const studentId = $("student-id").value.trim();
  const email = $("student-email").value.trim();
  const title = $("project-title").value.trim();
  let valid = true;

  if (name.length < 3 || name.length > 100 || !/^[ء-يA-Za-z ]+$/.test(name)) {
    $("name-error").textContent = "أدخل اسماً من 3 إلى 100 حرف، دون أرقام.";
    valid = false;
  }
  if (!/^[0-9]{10}$/.test(studentId)) {
    $("id-error").textContent = "الرقم الجامعي يجب أن يتكون من 10 أرقام.";
    valid = false;
  }
  if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("email-error").textContent = "أدخل بريداً إلكترونياً صحيحاً لا يتجاوز 100 حرف.";
    valid = false;
  }
  if (title.length < 5 || title.length > 100) {
    $("title-error").textContent = "عنوان المشروع من 5 إلى 100 حرف.";
    valid = false;
  }
  return valid ? { name, studentId, email, title } : null;
}

$("booking-form").addEventListener("submit", event => {
  event.preventDefault();
  const student = validateForm();
  if (!student) return;

  const bookings = readBookings();
  const conflict = bookings.some(item =>
    item.instructorId === state.instructor.id && item.day === state.day && item.time === state.slot
  );
  if (conflict) {
    $("form-message").textContent = "عذراً، تم حجز هذه الفترة للتو. اختر فترة أخرى.";
    showStage("slot");
    renderSlots();
    return;
  }

  const booking = {
    ...student,
    courseId: state.course.id,
    courseName: state.course.name,
    instructorId: state.instructor.id,
    instructorName: state.instructor.name,
    day: state.day,
    time: state.slot,
    createdAt: new Date().toISOString()
  };
  bookings.push(booking);
  writeBookings(bookings);
  $("success-details").textContent =
    `${booking.name}، تم حفظ موعدك لمساق ${booking.courseName} مع ${booking.instructorName} بتاريخ ${formatDay(booking.day)}، الساعة ${booking.time}.`;
  renderSavedBookings();
  showStage("success");
});

function renderSavedBookings() {
  const container = $("saved-bookings");
  const bookings = readBookings();
  if (!bookings.length) {
    container.innerHTML = '<p class="empty">لا توجد حجوزات محفوظة حتى الآن.</p>';
    return;
  }
  container.innerHTML = "";
  bookings.forEach(item => {
    const row = document.createElement("div");
    row.className = "booking-row";
    const details = document.createElement("span");
    details.textContent = `${item.name} — ${item.courseName} — ${item.instructorName} — ${formatDay(item.day)} — ${item.time}`;
    row.appendChild(details);
    container.appendChild(row);
  });
}

$("back-course").addEventListener("click", () => showStage("course"));
$("back-instructor").addEventListener("click", () => showStage("instructor"));
$("back-day").addEventListener("click", () => showStage("day"));
$("cancel-booking").addEventListener("click", () => showStage("slot"));
$("new-booking").addEventListener("click", () => {
  state.course = state.instructor = state.day = state.slot = null;
  renderCourses();
  showStage("course");
});
renderCourses();
renderSavedBookings();
showStage("course");
