"use strict";

const students = [];

const form = document.getElementById("student-form");
const surnameInput = document.getElementById("surname");
const gradeInputs = [
    document.getElementById("g1"),
    document.getElementById("g2"),
    document.getElementById("g3"),
    document.getElementById("g4"),
    document.getElementById("g5")
];
const errorBox = document.getElementById("form-error");
const btnRandom = document.getElementById("btn-random");
const btnSummary = document.getElementById("btn-summary");
const btnReset = document.getElementById("btn-reset");

const totalBadge = document.getElementById("total-badge");
const cntExcellent = document.getElementById("cnt-excellent");
const cntGood = document.getElementById("cnt-good");
const cntSatisfactory = document.getElementById("cnt-satisfactory");
const cntFailing = document.getElementById("cnt-failing");
const failingList = document.getElementById("failing-list");
const studentsTbody = document.getElementById("students-tbody");
const summarySection = document.getElementById("summary-section");

/**
 * Визначає категорію студента за масивом із 5 оцінок (від 2 до 5).
 * - "відмінник": усі оцінки дорівнюють 5;
 * - "неуспішний": є хоча б одна оцінка 2;
 * - "хорошист": усі оцінки 4 або 5 (без 2 і 3);
 * - "задовільно": є оцінки 3, але немає оцінок 2.
 */
function classifyStudent(grades) {
    if (grades.some((g) => g === 2)) {
        return { key: "failing", label: "Неуспішний" };
    }
    if (grades.every((g) => g === 5)) {
        return { key: "excellent", label: "Відмінник" };
    }
    if (grades.every((g) => g >= 4)) {
        return { key: "good", label: "Хорошист" };
    }
    return { key: "satisfactory", label: "Задовільно" };
}

function renderSummary() {
    const counts = {
        excellent: 0,
        good: 0,
        satisfactory: 0,
        failing: 0
    };
    const failingSurnames = [];

    for (const student of students) {
        counts[student.category.key] += 1;
        if (student.category.key === "failing") {
            failingSurnames.push(student.surname);
        }
    }

    totalBadge.textContent = "Усього: " + students.length;
    cntExcellent.textContent = String(counts.excellent);
    cntGood.textContent = String(counts.good);
    cntSatisfactory.textContent = String(counts.satisfactory);
    cntFailing.textContent = String(counts.failing);

    if (failingSurnames.length > 0) {
        failingList.textContent = failingSurnames.join(", ");
    } else {
        failingList.textContent = "Неуспішних студентів немає.";
    }
}

function renderTable() {
    studentsTbody.innerHTML = "";

    if (students.length === 0) {
        const emptyRow = document.createElement("tr");
        emptyRow.className = "empty-row";
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.textContent = "Список порожній. Додайте першого студента через форму вище.";
        emptyRow.appendChild(cell);
        studentsTbody.appendChild(emptyRow);
        return;
    }

    students.forEach((student, index) => {
        const tr = document.createElement("tr");

        const tdNum = document.createElement("td");
        tdNum.textContent = String(index + 1);

        const tdName = document.createElement("td");
        tdName.textContent = student.surname;

        const tdGrades = document.createElement("td");
        tdGrades.textContent = student.grades.join(", ");

        const tdCat = document.createElement("td");
        const span = document.createElement("span");
        span.className = "tag tag-" + student.category.key;
        span.textContent = student.category.label;
        tdCat.appendChild(span);

        tr.append(tdNum, tdName, tdGrades, tdCat);
        studentsTbody.appendChild(tr);
    });
}

function handleAddStudent(event) {
    event.preventDefault();
    errorBox.textContent = "";

    const surname = surnameInput.value.trim();
    if (surname.length < 2) {
        errorBox.textContent = "Введіть прізвище студента (щонайменше 2 символи).";
        surnameInput.focus();
        return;
    }

    const grades = [];
    for (const input of gradeInputs) {
        const raw = input.value.trim();
        const val = Number(raw);
        if (raw === "" || !Number.isInteger(val) || val < 2 || val > 5) {
            errorBox.textContent = "Кожна оцінка має бути цілим числом від 2 до 5.";
            input.focus();
            return;
        }
        grades.push(val);
    }

    const category = classifyStudent(grades);
    students.push({ surname, grades, category });

    renderTable();
    renderSummary();

    surnameInput.value = "";
    surnameInput.focus();
}

function fillRandomGrades() {
    errorBox.textContent = "";
    for (const input of gradeInputs) {
        const randomGrade = Math.floor(Math.random() * 4) + 2; // 2..5
        input.value = String(randomGrade);
    }
}

function handleReset() {
    students.length = 0;
    errorBox.textContent = "";
    renderTable();
    renderSummary();
}

form.addEventListener("submit", handleAddStudent);
btnRandom.addEventListener("click", fillRandomGrades);
btnSummary.addEventListener("click", () => {
    renderSummary();
    summarySection.scrollIntoView({ behavior: "smooth" });
});
btnReset.addEventListener("click", handleReset);
