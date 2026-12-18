
// 1. Default data and storage

let students = [
    { usn: "1ME25IS001", name: "Rahul", password: "Student@101", hasVoted: false },
    { usn: "1ME25IS002", name: "Priya", password: "Student@102", hasVoted: false },
    { usn: "1ME25IS003", name: "Arjun", password: "Student@103", hasVoted: false }
];

if (localStorage.getItem("students") === null) {
    localStorage.setItem("students", JSON.stringify(students));
}

if (localStorage.getItem("candidates") === null) {
    localStorage.setItem("candidates", "[]");
}

if (localStorage.getItem("electionStatus") === null) {
    localStorage.setItem("electionStatus", "Not Started");
}

if (localStorage.getItem("resultsPublished") === null) {
    localStorage.setItem("resultsPublished", "false");
}

let candidates = [];
let currentStudent = null;

function loadData() {
    students = JSON.parse(localStorage.getItem("students"));
    candidates = JSON.parse(localStorage.getItem("candidates"));
}

function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("candidates", JSON.stringify(candidates));
}

loadData();


// 2. Common functions

function get(id) {
    return document.getElementById(id);
}

function status() {
    return localStorage.getItem("electionStatus");
}

function isAdmin() {
    return sessionStorage.getItem("role") === "admin";
}

function logout() {
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("currentUSN");
    window.location.href = "index.html";
}

function showSection(id) {
    let sections = document.querySelectorAll(".dashboard-section");

    for (let i = 0; i < sections.length; i++) {
        sections[i].classList.add("hidden");
    }

    get(id).classList.remove("hidden");
}


// 3. Admin login

if (get("adminForm")) {
    get("adminForm").addEventListener("submit", function(event) {
        event.preventDefault();

        let id = get("adminId").value;
        let password = get("adminPassword").value;

        if (id === "admin" && password === "Admin@123") {
            sessionStorage.setItem("role", "admin");
            sessionStorage.removeItem("currentUSN");
            window.location.href = "admin-dashboard.html";
        } else {
            get("adminMessage").textContent = "Invalid ID or Password";
        }
    });
}


// 4. Student login

if (get("studentForm")) {
    get("studentForm").addEventListener("submit", function(event) {
        event.preventDefault();
        loadData();

        let usn = get("usn").value.trim().toUpperCase();
        let password = get("studentPassword").value;

        for (let student of students) {
            if (student.usn === usn && student.password === password) {
                sessionStorage.setItem("role", "student");
                sessionStorage.setItem("currentUSN", usn);
                window.location.href = "student-dashboard.html";
                return;
            }
        }

        get("studentMessage").textContent = "Invalid USN or Password";
    });
}


// 5. Admin dashboard statistics

function updateDashboard() {
    let votes = 0;
    let turnout = 0;

    for (let student of students) {
        if (student.hasVoted) {
            votes++;
        }
    }

    if (students.length > 0) {
        turnout = votes / students.length * 100;
    }

    get("totalStudents").textContent = students.length;
    get("totalCandidates").textContent = candidates.length;
    get("totalVotes").textContent = votes;
    get("pendingVoters").textContent = students.length - votes;
    get("electionStatus").textContent = status();
    get("manageElectionStatus").textContent = status();
    get("turnoutBar").style.width = turnout + "%";
    get("turnoutText").textContent = "Voter Turnout: " + turnout.toFixed(1) + "%";
}


// 6. Candidate enrollment

if (get("candidateForm")) {
    get("candidateForm").addEventListener("submit", function(event) {
        event.preventDefault();

        if (!isAdmin()) return;
        loadData();

        if (status() !== "Not Started") {
            alert("Candidate enrollment is closed!");
            return;
        }

        let name = get("candidateName").value.trim();
        let usn = get("candidateUSN").value.trim().toUpperCase();
        let department = get("candidateDepartment").value.trim();
        let manifesto = get("candidateManifesto").value.trim();

        if (!name || !usn || !department || !manifesto) {
            alert("Fill all fields!");
            return;
        }

        for (let candidate of candidates) {
            if (candidate.usn === usn) {
                alert("Candidate already enrolled!");
                return;
            }
        }

        let code = "MSEC" + (101 + candidates.length);

        candidates.push({
            name: name,
            usn: usn,
            department: department,
            manifesto: manifesto,
            code: code,
            votes: 0
        });

        saveData();
        get("candidateForm").reset();
        refreshAdmin();
        alert("Candidate enrolled! Code: " + code);
    });
}


// 7. Student enrollment

if (get("addStudentForm")) {
    get("addStudentForm").addEventListener("submit", function(event) {
        event.preventDefault();

        if (!isAdmin()) return;
        loadData();

        if (status() !== "Not Started") {
            alert("Student enrollment is closed!");
            return;
        }

        let name = get("newStudentName").value.trim();
        let usn = get("newStudentUSN").value.trim().toUpperCase();
        let password = get("newStudentPassword").value;

        if (!name || !usn || password.trim().length < 6) {
            alert("Enter valid student details!");
            return;
        }

        for (let student of students) {
            if (student.usn === usn) {
                alert("USN already registered!");
                return;
            }
        }

        students.push({
            name: name,
            usn: usn,
            password: password,
            hasVoted: false
        });

        saveData();
        get("addStudentForm").reset();
        refreshAdmin();
        alert("Student added successfully!");
    });
}


// 8. Display admin tables

function addRow(list, values) {
    let row = list.insertRow();

    for (let value of values) {
        row.insertCell().textContent = value;
    }
}

function displayCandidates() {
    let list = get("candidateList");
    list.innerHTML = "";

    for (let c of candidates) {
        addRow(list, [
            c.name, c.usn, c.department,
            c.manifesto, c.code, c.votes
        ]);
    }
}

function displayStudents() {
    let list = get("studentList");
    list.innerHTML = "";

    for (let student of students) {
        let votingStatus = "Not Voted";

        if (student.hasVoted) {
            votingStatus = "Voted";
        }

        addRow(list, [student.name, student.usn, votingStatus]);
    }
}


// 9. Find logged-in student

function findCurrentStudent() {
    let usn = sessionStorage.getItem("currentUSN");

    for (let student of students) {
        if (student.usn === usn) {
            return student;
        }
    }

    return null;
}


// 10. Create HTML elements

function create(tag, text, className) {
    let element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    return element;
}


// 11. Display student candidates

function displayStudentCandidates() {
    let list = get("studentCandidateList");
    list.innerHTML = "";

    if (candidates.length === 0) {
        list.textContent = "No candidates enrolled yet.";
    }

    for (let c of candidates) {
        let card = create("div", "", "candidate-card");

        card.appendChild(create("h2", c.name, ""));
        card.appendChild(create("p", c.department, ""));
        card.appendChild(create("p", c.manifesto, ""));
        card.appendChild(create("p", "Election Code: " + c.code, "candidate-code"));

        list.appendChild(card);
    }
}


// 12. Student dashboard

function updateStudentDashboard() {
    get("welcomeName").textContent = "Welcome, " + currentStudent.name + "!";
    get("displayUSN").textContent = "USN: " + currentStudent.usn;
    get("studentElectionStatus").textContent = "Election: " + status();

    get("votingPanel").classList.add("hidden");
    get("voteSuccess").classList.add("hidden");

    if (currentStudent.hasVoted) {
        get("votingStatus").textContent = "Voting Status: Voted";
        get("votingStatus").style.color = "#0d9488";
        get("voteSuccess").classList.remove("hidden");
    } else {
        get("votingStatus").textContent = "Voting Status: Not Voted";
        get("votingStatus").style.color = "#d97706";

        if (status() === "Active") {
            get("votingPanel").classList.remove("hidden");
        }
    }

    displayStudentCandidates();
    displayStudentResults();
}


// 13. Voting functionality

if (get("voteForm")) {
    get("voteForm").addEventListener("submit", function(event) {
        event.preventDefault();

        loadData();
        currentStudent = findCurrentStudent();

        if (!currentStudent || sessionStorage.getItem("role") !== "student") {
            logout();
            return;
        }

        if (status() !== "Active") {
            alert("Election is not active!");
            updateStudentDashboard();
            return;
        }

        if (currentStudent.hasVoted) {
            alert("You have already voted!");
            updateStudentDashboard();
            return;
        }

        let code = get("voteCode").value.trim().toUpperCase();

        for (let candidate of candidates) {
            if (candidate.code === code) {

                if (!confirm("Vote for " + candidate.name + "?")) {
                    return;
                }

                candidate.votes++;
                currentStudent.hasVoted = true;

                saveData();
                get("voteForm").reset();
                updateStudentDashboard();
                return;
            }
        }

        alert("Invalid candidate code!");
    });
}


// 14. Start election

function startElection() {
    if (!isAdmin()) return;

    loadData();

    if (status() !== "Not Started") {
        alert("Reset the election first!");
        return;
    }

    if (candidates.length < 2 || students.length === 0) {
        alert("Enroll at least two candidates and eligible students!");
        return;
    }

    if (confirm("Start election?")) {
        localStorage.setItem("electionStatus", "Active");
        localStorage.setItem("resultsPublished", "false");
        refreshAdmin();
    }
}


// 15. Close election

function closeElection() {
    if (!isAdmin()) return;

    if (status() !== "Active") {
        alert("No active election!");
        return;
    }

    if (confirm("Close election?")) {
        localStorage.setItem("electionStatus", "Closed");
        refreshAdmin();
    }
}


// 16. Calculate winner

function calculateWinner() {
    let highest = 0;
    let winners = [];

    for (let candidate of candidates) {
        if (candidate.votes > highest) {
            highest = candidate.votes;
            winners = [candidate.name];
        } else if (candidate.votes === highest) {
            winners.push(candidate.name);
        }
    }

    if (highest === 0) {
        return "No votes have been cast.";
    }

    if (winners.length > 1) {
        return "Election Tie: " + winners.join(", ");
    }

    return "Winner: " + winners[0] + " (" + highest + " votes)";
}


// 17. Display results

function displayResults() {
    let list = get("resultList");
    list.innerHTML = "";

    let total = 0;

    for (let candidate of candidates) {
        total += candidate.votes;
    }

    if (status() === "Closed") {
        get("winnerBox").textContent = calculateWinner();
    } else {
        get("winnerBox").textContent = "Winner will be announced after closing.";
    }

    for (let c of candidates) {
        let percentage = 0;

        if (total > 0) {
            percentage = c.votes / total * 100;
        }

        let card = create("div", "", "result-card");
        let track = create("div", "", "result-track");
        let fill = create("div", "", "result-fill");

        fill.style.width = percentage + "%";

        card.appendChild(create("h3", c.name, ""));
        card.appendChild(create("p", c.code + " | " + c.votes + " votes | " + percentage.toFixed(1) + "%", ""));

        track.appendChild(fill);
        card.appendChild(track);
        list.appendChild(card);
    }
}


// 18. Publish results

function publishResults() {
    if (!isAdmin()) return;

    if (status() !== "Closed") {
        alert("Close the election first!");
        return;
    }

    if (confirm("Publish results?")) {
        localStorage.setItem("resultsPublished", "true");
        refreshAdmin();
        alert("Results published successfully!");
    }
}

function displayStudentResults() {
    let result = get("studentResults");

    if (!result) return;

    if (localStorage.getItem("resultsPublished") === "true" && status() === "Closed") {
        result.textContent = calculateWinner();
        result.style.color = "#0d9488";
        result.style.fontWeight = "bold";
    } else {
        result.textContent = "Results will be available after publication.";
        result.style.color = "";
        result.style.fontWeight = "";
    }
}


// 19. Reset election

function resetElection() {
    if (!isAdmin()) return;

    if (status() === "Active") {
        alert("Close the election first!");
        return;
    }

    if (!confirm("Reset all votes?")) return;

    loadData();

    for (let student of students) {
        student.hasVoted = false;
    }

    for (let candidate of candidates) {
        candidate.votes = 0;
    }

    saveData();

    localStorage.setItem("electionStatus", "Not Started");
    localStorage.setItem("resultsPublished", "false");

    refreshAdmin();
    alert("Election reset successfully!");
}


// 20. Initialize dashboards

function refreshAdmin() {
    loadData();
    updateDashboard();
    displayCandidates();
    displayStudents();
    displayResults();
}

if (get("adminDashboard")) {
    if (isAdmin()) {
        refreshAdmin();
    } else {
        window.location.href = "admin-login.html";
    }
}

if (get("studentDashboard")) {
    currentStudent = findCurrentStudent();

    if (sessionStorage.getItem("role") !== "student" || !currentStudent) {
        window.location.href = "student-login.html";
    } else {
        updateStudentDashboard();
    }
}
