// ============================================
// 1. HTML ELEMENTS
// ============================================

const $ = id => document.getElementById(id);

const addStudentBtn = $("addStudentBtn");
const studentDialog = $("studentDialog");
const studentForm = $("studentForm");

const studentId = $("studentId");
const studentName = $("studentName");
const studentEmail = $("studentEmail");
const studentCourse = $("studentCourse");
const studentMarks = $("studentMarks");

const dialogTitle = $("dialogTitle");

const closeDialogBtn = $("closeDialogBtn");
const cancelBtn = $("cancelBtn");

const studentTableBody = $("studentTableBody");

const searchInput = $("searchInput");
const courseFilter = $("courseFilter");
const sortStudents = $("sortStudents");
const resetFiltersBtn = $("resetFiltersBtn");

const totalStudents = $("totalStudents");
const averageMarks = $("averageMarks");
const topPerformer = $("topPerformer");
const topMarks = $("topMarks");

const presentCount = $("presentCount");
const attendancePercentage = $("attendancePercentage");

const attendancePresent = $("attendancePresent");
const attendanceAbsent = $("attendanceAbsent");
const attendanceTotal = $("attendanceTotal");

const emptyMessage = $("emptyMessage");

const exportBtn = $("exportBtn");

const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");
const pageInfo = $("pageInfo");

const themeToggle = $("themeToggle");

const profileDialog = $("profileDialog");
const profileContent = $("profileContent");
const closeProfileBtn = $("closeProfileBtn");


// ============================================
// 2. CONFIGURATION
// ============================================

const PAGE_SIZE = 5;

const STORAGE_KEY = "campusdesk_students_v3";
const ATTENDANCE_KEY = "campusdesk_attendance_v3";
const THEME_KEY = "campusdesk_theme";

let currentPage = 1;

let courseChart = null;
let gradeChart = null;


// ============================================
// 3. SAMPLE DATA
// ============================================

const sampleStudents = [

    {
        id: 1,
        name: "Ananya",
        email: "ananya@gmail.com",
        course: "Computer Science",
        marks: 90
    },

    {
        id: 2,
        name: "Rahul",
        email: "rahul@gmail.com",
        course: "Data Science",
        marks: 85
    },

    {
        id: 3,
        name: "Priya",
        email: "priya@gmail.com",
        course: "Information Technology",
        marks: 92
    },

    {
        id: 4,
        name: "Kiran",
        email: "kiran@gmail.com",
        course: "DSA",
        marks: 75
    },

    {
        id: 5,
        name: "Sneha",
        email: "sneha@gmail.com",
        course: "Computer Science",
        marks: 88
    },

    {
        id: 6,
        name: "Arjun",
        email: "arjun@gmail.com",
        course: "Data Science",
        marks: 65
    },

    {
        id: 7,
        name: "Meena",
        email: "meena@gmail.com",
        course: "Information Technology",
        marks: 95
    }

];


// ============================================
// 4. LOCAL STORAGE
// ============================================

function loadJSON(key, fallback) {

    try {

        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value);

    } catch (error) {

        console.error("Storage error:", error);

        return fallback;

    }

}


let students = loadJSON(STORAGE_KEY, null);

if (!Array.isArray(students)) {
    students = sampleStudents.map(student => ({ ...student }));
}


let attendance = loadJSON(ATTENDANCE_KEY, {});

if (
    !attendance ||
    typeof attendance !== "object" ||
    Array.isArray(attendance)
) {
    attendance = {};
}


function saveData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(students)
        );

        localStorage.setItem(
            ATTENDANCE_KEY,
            JSON.stringify(attendance)
        );

    } catch (error) {

        alert("Unable to save data. Check your browser storage.");

        console.error(error);

    }

}


// ============================================
// 5. DATE HELPER
// ============================================

function getToday() {

    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// ============================================
// 6. GRADE CALCULATION
// ============================================

function calculateGrade(marks) {

    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 50) return "D";

    return "F";

}


// ============================================
// 7. SAFE HTML
// ============================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return map[character];

    });

}


// ============================================
// 8. ATTENDANCE HELPERS
// ============================================

function getAttendance(studentId) {

    const today = getToday();

    return attendance[today]?.[studentId] || "Not Marked";

}


function setAttendance(studentId, status) {

    const today = getToday();

    if (!attendance[today]) {
        attendance[today] = {};
    }

    attendance[today][studentId] = status;

    saveData();

    updateDashboard();

    renderAttendanceSummary();

}


// ============================================
// 9. DASHBOARD STATISTICS
// ============================================

function updateDashboard() {

    totalStudents.textContent = students.length;

    if (students.length === 0) {

        averageMarks.textContent = "0%";

        topPerformer.textContent = "-";

        topMarks.textContent = "No records";

    } else {

        const total = students.reduce(
            (sum, student) => sum + Number(student.marks),
            0
        );

        averageMarks.textContent =
            (total / students.length).toFixed(1) + "%";


        const top = [...students].sort(
            (a, b) => Number(b.marks) - Number(a.marks)
        )[0];

        topPerformer.textContent = top.name;

        topMarks.textContent = top.marks + "% marks";

    }


    const present = students.filter(
        student => getAttendance(student.id) === "Present"
    ).length;

    const marked = students.filter(
        student => getAttendance(student.id) !== "Not Marked"
    ).length;

    presentCount.textContent = present;

    attendancePercentage.textContent = students.length
        ? Math.round((present / students.length) * 100) + "% attendance"
        : "0% attendance";

    renderAttendanceSummary();

}


// ============================================
// 10. ATTENDANCE SUMMARY
// ============================================

function renderAttendanceSummary() {

    const present = students.filter(
        student => getAttendance(student.id) === "Present"
    ).length;

    const absent = students.filter(
        student => getAttendance(student.id) === "Absent"
    ).length;

    attendancePresent.textContent = present;

    attendanceAbsent.textContent = absent;

    attendanceTotal.textContent = students.length;

}


// ============================================
// 11. FILTER AND SORT
// ============================================

function getFilteredStudents() {

    const search = searchInput.value.toLowerCase().trim();

    let result = students.filter(student => {

        return (

            student.name.toLowerCase().includes(search) ||

            student.email.toLowerCase().includes(search) ||

            student.course.toLowerCase().includes(search)

        );

    });


    if (courseFilter.value !== "all") {

        result = result.filter(
            student => student.course === courseFilter.value
        );

    }


    switch (sortStudents.value) {

        case "nameAsc":

            result.sort((a, b) =>
                a.name.localeCompare(b.name)
            );

            break;

        case "nameDesc":

            result.sort((a, b) =>
                b.name.localeCompare(a.name)
            );

            break;

        case "marksHigh":

            result.sort((a, b) =>
                Number(b.marks) - Number(a.marks)
            );

            break;

        case "marksLow":

            result.sort((a, b) =>
                Number(a.marks) - Number(b.marks)
            );

            break;

    }

    return result;

}


// ============================================
// 12. STUDENT TABLE + PAGINATION
// ============================================

function renderStudents() {

    const filteredStudents = getFilteredStudents();

    const totalPages = Math.ceil(
        filteredStudents.length / PAGE_SIZE
    );

    if (currentPage > totalPages) {
        currentPage = Math.max(1, totalPages);
    }

    const start = (currentPage - 1) * PAGE_SIZE;

    const pageStudents = filteredStudents.slice(
        start,
        start + PAGE_SIZE
    );

    studentTableBody.innerHTML = "";

    emptyMessage.hidden = filteredStudents.length !== 0;


    pageStudents.forEach(student => {

        const row = document.createElement("tr");

        const status = getAttendance(student.id);

        row.innerHTML = `

            <td>
                <strong>${escapeHTML(student.name)}</strong>
            </td>

            <td>${escapeHTML(student.email)}</td>

            <td>${escapeHTML(student.course)}</td>

            <td>${Number(student.marks)}%</td>

            <td>
                <span class="grade">
                    ${calculateGrade(Number(student.marks))}
                </span>
            </td>

            <td>

                <select
                    class="attendance-select"
                    data-attendance-id="${student.id}"
                    aria-label="Attendance for ${escapeHTML(student.name)}"
                >

                    <option value="Not Marked"
                        ${status === "Not Marked" ? "selected" : ""}>
                        Not Marked
                    </option>

                    <option value="Present"
                        ${status === "Present" ? "selected" : ""}>
                        Present
                    </option>

                    <option value="Absent"
                        ${status === "Absent" ? "selected" : ""}>
                        Absent
                    </option>

                </select>

            </td>

            <td>

                <button
                    class="view-btn"
                    data-action="view"
                    data-id="${student.id}"
                >
                    View
                </button>

                <button
                    class="edit-btn"
                    data-action="edit"
                    data-id="${student.id}"
                >
                    Edit
                </button>

                <button
                    class="delete-btn"
                    data-action="delete"
                    data-id="${student.id}"
                >
                    Delete
                </button>

            </td>

        `;

        studentTableBody.appendChild(row);

    });


    pageInfo.textContent =
        `Page ${totalPages ? currentPage : 0} of ${totalPages} | ${filteredStudents.length} students`;

    prevBtn.disabled = currentPage <= 1;

    nextBtn.disabled =
        totalPages === 0 || currentPage >= totalPages;

}


// ============================================
// 13. PAGINATION EVENTS
// ============================================

prevBtn.addEventListener("click", function() {

    if (currentPage > 1) {

        currentPage--;

        renderStudents();

    }

});


nextBtn.addEventListener("click", function() {

    const totalPages = Math.ceil(
        getFilteredStudents().length / PAGE_SIZE
    );

    if (currentPage < totalPages) {

        currentPage++;

        renderStudents();

    }

});


// ============================================
// 14. SEARCH, FILTER AND RESET
// ============================================

searchInput.addEventListener("input", function() {

    currentPage = 1;

    renderStudents();

});


courseFilter.addEventListener("change", function() {

    currentPage = 1;

    renderStudents();

});


sortStudents.addEventListener("change", function() {

    currentPage = 1;

    renderStudents();

});


resetFiltersBtn.addEventListener("click", function() {

    searchInput.value = "";

    courseFilter.value = "all";

    sortStudents.value = "default";

    currentPage = 1;

    renderStudents();

});


// ============================================
// 15. ADD STUDENT
// ============================================

function openAddStudentForm() {

    studentForm.reset();

    studentId.value = "";

    dialogTitle.textContent = "Add New Student";

    studentDialog.showModal();

}


addStudentBtn.addEventListener("click", openAddStudentForm);


// ============================================
// 16. EDIT STUDENT
// ============================================

function editStudent(id) {

    const student = students.find(
        student => String(student.id) === String(id)
    );

    if (!student) return;

    studentForm.reset();

    studentId.value = student.id;

    studentName.value = student.name;

    studentEmail.value = student.email;

    studentCourse.value = student.course;

    studentMarks.value = student.marks;

    dialogTitle.textContent = "Edit Student";

    studentDialog.showModal();

}


// ============================================
// 17. FORM VALIDATION + SAVE
// ============================================

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!studentForm.reportValidity()) {
        return;
    }

    const name = studentName.value.trim();

    const email = studentEmail.value.trim();

    const course = studentCourse.value;

    const marks = Number(studentMarks.value);


    if (!name || !email || !course) {

        alert("Please fill in all fields.");

        return;

    }


    if (!/^[A-Za-z][A-Za-z .'-]{1,59}$/.test(name)) {

        alert("Please enter a valid student name.");

        return;

    }


    if (marks < 0 || marks > 100 || studentMarks.value === "") {

        alert("Marks must be between 0 and 100.");

        return;

    }


    const duplicate = students.some(student => {

        return (

            student.email.toLowerCase() === email.toLowerCase() &&

            String(student.id) !== studentId.value

        );

    });


    if (duplicate) {

        alert("This email is already registered.");

        return;

    }


    if (studentId.value) {

        students = students.map(student => {

            if (String(student.id) === studentId.value) {

                return {
                    ...student,
                    name,
                    email,
                    course,
                    marks
                };

            }

            return student;

        });

        alert("Student updated successfully!");

    } else {

        students.push({

            id: Date.now(),

            name,

            email,

            course,

            marks

        });

        alert("Student added successfully!");

    }


    saveData();

    currentPage = 1;

    studentDialog.close();

    studentForm.reset();

    refreshDashboard();

});


// ============================================
// 18. DELETE STUDENT
// ============================================

function deleteStudent(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    students = students.filter(
        student => String(student.id) !== String(id)
    );


    // Remove this student's attendance records
    Object.keys(attendance).forEach(date => {

        if (attendance[date]) {
            delete attendance[date][id];
        }

    });


    saveData();

    refreshDashboard();

}


// ============================================
// 19. STUDENT PROFILE
// ============================================

function viewStudent(id) {

    const student = students.find(
        student => String(student.id) === String(id)
    );

    if (!student) return;

    const status = getAttendance(student.id);

    profileContent.innerHTML = `

        <h3>${escapeHTML(student.name)}</h3>

        <p>
            <strong>Student ID:</strong>
            ${student.id}
        </p>

        <p>
            <strong>Email:</strong>
            ${escapeHTML(student.email)}
        </p>

        <p>
            <strong>Course:</strong>
            ${escapeHTML(student.course)}
        </p>

        <p>
            <strong>Marks:</strong>
            ${Number(student.marks)}%
        </p>

        <p>
            <strong>Grade:</strong>
            ${calculateGrade(Number(student.marks))}
        </p>

        <p>
            <strong>Today's Attendance:</strong>
            ${status}
        </p>

    `;

    profileDialog.showModal();

}


closeProfileBtn.addEventListener("click", function() {

    profileDialog.close();

});


// ============================================
// 20. TABLE ACTION EVENTS
// ============================================

studentTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;


    if (action === "view") {

        viewStudent(id);

    }

    if (action === "edit") {

        editStudent(id);

    }

    if (action === "delete") {

        deleteStudent(id);

    }

});


// ============================================
// 21. ATTENDANCE MANAGEMENT
// ============================================

studentTableBody.addEventListener("change", function(event) {

    const select = event.target.closest(
        "select[data-attendance-id]"
    );

    if (!select) return;

    const id = select.dataset.attendanceId;

    setAttendance(id, select.value);

});


// ============================================
// 22. EXPORT TO CSV
// ============================================

exportBtn.addEventListener("click", function() {

    if (students.length === 0) {

        alert("No student records available to export.");

        return;

    }


    const headers = [

        "Student ID",

        "Name",

        "Email",

        "Course",

        "Marks",

        "Grade",

        "Today's Attendance"

    ];


    const rows = students.map(student => [

        student.id,

        student.name,

        student.email,

        student.course,

        student.marks,

        calculateGrade(Number(student.marks)),

        getAttendance(student.id)

    ]);


    function csvEscape(value) {

        let text = String(value);

        // Prevent spreadsheet formula execution
        if (/^[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';

    }


    const csvContent = [

        headers,

        ...rows

    ].map(row =>

        row.map(csvEscape).join(",")

    ).join("\r\n");


    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );


    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "CampusDesk_Students.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// ============================================
// 23. DASHBOARD CHARTS
// ============================================

function updateCharts() {

    if (typeof Chart === "undefined") {
        console.error("Chart.js could not be loaded.");
        return;
    }


    const courses = [
        "Computer Science",
        "Data Science",
        "Information Technology",
        "DSA"
    ];


    const courseCounts = courses.map(course =>

        students.filter(
            student => student.course === course
        ).length

    );


    const grades = ["A+", "A", "B", "C", "D", "F"];


    const gradeCounts = grades.map(grade =>

        students.filter(
            student => calculateGrade(Number(student.marks)) === grade
        ).length

    );


    const dark = document.body.classList.contains("dark-mode");

    const textColor = dark ? "#f1f5f9" : "#475569";


    if (courseChart) {
        courseChart.destroy();
    }

    if (gradeChart) {
        gradeChart.destroy();
    }


    courseChart = new Chart($("courseChart"), {

        type: "bar",

        data: {

            labels: courses,

            datasets: [{

                label: "Number of Students",

                data: courseCounts,

                backgroundColor: [
                    "#536df5",
                    "#26a69a",
                    "#ffb74d",
                    "#ec6b86"
                ],

                borderRadius: 6

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {
                    labels: {
                        color: textColor
                    }
                }

            },

            scales: {

                x: {
                    ticks: { color: textColor }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0,
                        color: textColor
                    }
                }

            }

        }

    });


    gradeChart = new Chart($("gradeChart"), {

        type: "doughnut",

        data: {

            labels: grades,

            datasets: [{

                data: gradeCounts,

                backgroundColor: [
                    "#536df5",
                    "#26a69a",
                    "#ffb74d",
                    "#ec6b86",
                    "#8e78d8",
                    "#94a3b8"
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {
                        color: textColor
                    }

                }

            }

        }

    });

}


// ============================================
// 24. DARK MODE
// ============================================

function applyTheme(theme) {

    const dark = theme === "dark";

    document.body.classList.toggle("dark-mode", dark);

    themeToggle.textContent = dark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    if (courseChart || gradeChart) {
        updateCharts();
    }

}


themeToggle.addEventListener("click", function() {

    const isDark = document.body.classList.contains("dark-mode");

    const newTheme = isDark ? "light" : "dark";

    localStorage.setItem(THEME_KEY, newTheme);

    applyTheme(newTheme);

});


applyTheme(localStorage.getItem(THEME_KEY) || "light");


// ============================================
// 25. CLOSE DIALOGS
// ============================================

closeDialogBtn.addEventListener("click", function() {

    studentDialog.close();

});


cancelBtn.addEventListener("click", function() {

    studentDialog.close();

});


// ============================================
// 26. REFRESH DASHBOARD
// ============================================

function refreshDashboard() {

    renderStudents();

    updateDashboard();

    updateCharts();

}


// ============================================
// 27. INITIALIZE
// ============================================

refreshDashboard();