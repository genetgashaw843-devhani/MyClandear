
/* =========================================
   ETHIOPIAN CALENDAR & SMART PLANNER
   Developer: Genet Gashaw
   User ID: 01342
   Technology: HTML, CSS, JavaScript
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =========================================
       1. USER INFORMATION
    ========================================= */

    const userProfile = {
        name: "Genet Gashaw",
        id: "01342",
        country: "Ethiopia"
    };

    console.log("Developer:", userProfile.name);
    console.log("User ID:", userProfile.id);
    console.log("Country:", userProfile.country);


    /* =========================================
       2. HELPER FUNCTIONS
    ========================================= */

    const $ = id => document.getElementById(id);

    function addListener(id, event, callback) {
        const element = $(id);
        if (element) {
            element.addEventListener(event, callback);
        }
    }

    function setText(id, value) {
        const element = $(id);
        if (element) element.textContent = value;
    }


    /* =========================================
       3. REMOVE DASHBOARD HEADING
    ========================================= */

    function removeDashboardHeading() {
        document.querySelectorAll("h1, h2, h3, p").forEach(element => {
            const text = element.textContent.trim();

            if (
                text === "My Dashboard" ||
                text === "Manage your time, events and daily activities."
            ) {
                element.remove();
            }
        });
    }

    removeDashboardHeading();


    /* =========================================
       4. GLOBAL VARIABLES
    ========================================= */

    const monthsEthiopian = [
        "Meskerem", "Tikimt", "Hidar",
        "Tahsas", "Tir", "Yekatit",
        "Megabit", "Miazia", "Ginbot",
        "Sene", "Hamle", "Nehase", "Pagume"
    ];

    const monthsAmharic = [
        "መስከረም", "ጥቅምት", "ህዳር",
        "ታህሳስ", "ጥር", "የካቲት",
        "መጋቢት", "ሚያዝያ", "ግንቦት",
        "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"
    ];

    const weekDays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    let selectedDate = new Date();
    let currentLanguage = "en";

    let tasks = [];

    try {
        tasks = JSON.parse(
            localStorage.getItem("genetCalendarTasks") || "[]"
        );

        if (!Array.isArray(tasks)) tasks = [];
    } catch (error) {
        tasks = [];
    }

    const ethiopianFormatter = new Intl.DateTimeFormat(
        "en-u-ca-ethiopic-nu-latn",
        {
            year: "numeric",
            month: "numeric",
            day: "numeric",
            timeZone: "UTC"
        }
    );


    /* =========================================
       5. ETHIOPIAN DATE CONVERSION
    ========================================= */

    function getEthiopianDate(date) {

        const safeDate = new Date(Date.UTC(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            12
        ));

        const parts = ethiopianFormatter.formatToParts(safeDate);

        return {
            year: Number(parts.find(p => p.type === "year").value),
            month: Number(parts.find(p => p.type === "month").value),
            day: Number(parts.find(p => p.type === "day").value)
        };
    }


    function isEthiopianLeapYear(year) {
        return year % 4 === 3;
    }


    function getEthiopianMonthDays(year, month) {
        if (month < 13) return 30;
        return isEthiopianLeapYear(year) ? 6 : 5;
    }


    function ethiopianToGregorian(year, month, day) {

        if (
            !Number.isInteger(year) ||
            !Number.isInteger(month) ||
            !Number.isInteger(day) ||
            year < 1 ||
            month < 1 || month > 13 ||
            day < 1 ||
            day > getEthiopianMonthDays(year, month)
        ) {
            throw new Error("Invalid Ethiopian date.");
        }

        const target = year * 372 + month * 31 + day;

        let low = Date.UTC(year + 7, 0, 1);
        let high = Date.UTC(year + 9, 0, 1);

        while (low <= high) {

            const mid = Math.floor((low + high) / 2);
            const d = new Date(mid);

            const dayTime = Date.UTC(
                d.getUTCFullYear(),
                d.getUTCMonth(),
                d.getUTCDate()
            );

            const et = getEthiopianDate(new Date(dayTime));

            const result =
                et.year * 372 + et.month * 31 + et.day;

            if (result === target) {
                return new Date(
                    d.getUTCFullYear(),
                    d.getUTCMonth(),
                    d.getUTCDate()
                );
            }

            if (result < target) {
                low = dayTime + 86400000;
            } else {
                high = dayTime - 86400000;
            }
        }

        throw new Error("Ethiopian date does not exist.");
    }


    function formatEthiopianDate(date) {

        const et = getEthiopianDate(date);

        const month = currentLanguage === "am"
            ? monthsAmharic[et.month - 1]
            : monthsEthiopian[et.month - 1];

        return `${month} ${et.day}, ${et.year}`;
    }


    function formatGregorianDate(date) {

        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
    }


    function dateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }


    /* =========================================
       6. DASHBOARD DATES
    ========================================= */

    function updateDashboardDates() {

        setText(
            "ethiopianDate",
            formatEthiopianDate(new Date())
        );

        setText(
            "gregorianDate",
            formatGregorianDate(new Date())
        );
    }


    /* =========================================
       7. CALENDAR ELEMENTS
    ========================================= */

    const calendarGrid = $("calendarGrid");
    const calendarTitle = $("calendarTitle");
    const calendarType = $("calendarType");
    const calendarView = $("calendarView");


    /* =========================================
       8. ETHIOPIAN HOLIDAYS
    ========================================= */

    const holidays = [
        {
            name: "Ethiopian New Year",
            nameAm: "እንቁጣጣሽ",
            month: 1,
            day: 1
        },
        {
            name: "Meskel",
            nameAm: "መስቀል",
            month: 1,
            day: 17
        },
        {
            name: "Genna",
            nameAm: "ገና",
            month: 4,
            day: 29
        },
        {
            name: "Timket",
            nameAm: "ጥምቀት",
            month: 5,
            day: 11
        },
        {
            name: "Adwa Victory Day",
            nameAm: "የዓድዋ ድል በዓል",
            month: 6,
            day: 23
        },
        {
            name: "International Workers' Day",
            nameAm: "የሰራተኞች ቀን",
            month: 8,
            day: 23
        },
        {
            name: "Patriots' Victory Day",
            nameAm: "የአርበኞች ድል በዓል",
            month: 8,
            day: 27
        }
    ];


    function isHoliday(date) {

        const et = getEthiopianDate(date);

        return holidays.some(h =>
            h.month === et.month && h.day === et.day
        );
    }


    function getHolidayName(date) {

        const et = getEthiopianDate(date);

        const holiday = holidays.find(h =>
            h.month === et.month && h.day === et.day
        );

        return holiday ? holiday.name : "";
    }


    /* =========================================
       9. TASK MANAGEMENT
    ========================================= */

    function saveTasks() {
        localStorage.setItem(
            "genetCalendarTasks",
            JSON.stringify(tasks)
        );
    }


    function hasTaskOnDate(date) {
        return tasks.some(task =>
            task.date === dateKey(date)
        );
    }


    function addTask(title, date = new Date(), priority = "medium") {

        const task = {
            id: Date.now() + Math.random(),
            title: title,
            date: dateKey(date),
            priority: priority,
            completed: false
        };

        tasks.push(task);

        saveTasks();
        renderTasks();
        updateTaskCount();
        renderCalendar();
    }


    /* =========================================
       10. CALENDAR RENDERING
    ========================================= */

    function renderCalendar() {

        if (!calendarGrid || !calendarType || !calendarView) {
            console.error("Calendar HTML elements are missing.");
            return;
        }

        calendarGrid.innerHTML = "";

        const type = calendarType.value;
        const view = calendarView.value;

        if (view === "year") {
            renderYearView();
            return;
        }

        if (view === "day") {
            renderSingleDay(selectedDate);
            return;
        }

        if (view === "week") {
            renderWeekView(selectedDate);
            return;
        }

        let year;
        let month;
        let firstDay;
        let daysInMonth;

        if (type === "ethiopian") {

            const et = getEthiopianDate(selectedDate);

            year = et.year;
            month = et.month;

            firstDay = ethiopianToGregorian(year, month, 1);

            daysInMonth = getEthiopianMonthDays(year, month);

            if (calendarTitle) {
                calendarTitle.textContent =
                    `${monthsEthiopian[month - 1]} ${year}`;
            }

        } else {

            year = selectedDate.getFullYear();
            month = selectedDate.getMonth();

            firstDay = new Date(year, month, 1);

            daysInMonth =
                new Date(year, month + 1, 0).getDate();

            if (calendarTitle) {
                calendarTitle.textContent =
                    new Date(year, month, 1).toLocaleDateString(
                        "en-US",
                        { month: "long", year: "numeric" }
                    );
            }
        }


        weekDays.forEach(day => {

            const element = document.createElement("div");

            element.className = "calendar-day";
            element.textContent = day;

            calendarGrid.appendChild(element);
        });


        for (let i = 0; i < firstDay.getDay(); i++) {
            calendarGrid.appendChild(
                document.createElement("div")
            );
        }


        for (let day = 1; day <= daysInMonth; day++) {

            let date;

            if (type === "ethiopian") {
                date = ethiopianToGregorian(year, month, day);
            } else {
                date = new Date(year, month, day);
            }

            const element = document.createElement("div");

            element.className = "calendar-date";

            if (dateKey(date) === dateKey(new Date())) {
                element.classList.add("today");
            }

            if (isHoliday(date)) {
                element.classList.add("holiday");
            }

            if (hasTaskOnDate(date)) {
                element.classList.add("event");
            }

            element.textContent = day;

            element.title =
                getHolidayName(date) || formatGregorianDate(date);

            element.addEventListener("click", () => {

                selectedDate = new Date(date);

                const action = prompt(
                    `${formatGregorianDate(date)}\n` +
                    `Ethiopian date: ${formatEthiopianDate(date)}\n` +
                    `Holiday: ${getHolidayName(date) || "None"}\n\n` +
                    "Enter a task for this date:"
                );

                if (action && action.trim()) {
                    addTask(action.trim(), date);
                }
            });

            calendarGrid.appendChild(element);
        }
    }


    /* =========================================
       11. WEEK VIEW
    ========================================= */

    function renderWeekView(date) {

        if (calendarTitle) {
            calendarTitle.textContent = "Weekly Calendar";
        }

        weekDays.forEach(day => {

            const header = document.createElement("div");

            header.className = "calendar-day";
            header.textContent = day;

            calendarGrid.appendChild(header);
        });

        const start = new Date(date);

        start.setDate(start.getDate() - start.getDay());

        for (let i = 0; i < 7; i++) {

            const current = new Date(start);

            current.setDate(start.getDate() + i);

            const element = document.createElement("div");

            element.className = "calendar-date";

            if (isHoliday(current)) {
                element.classList.add("holiday");
            }

            if (hasTaskOnDate(current)) {
                element.classList.add("event");
            }

            const strong = document.createElement("strong");
            strong.textContent = current.getDate();

            const small = document.createElement("small");
            small.textContent = current.toLocaleDateString(
                "en-US",
                { month: "short" }
            );

            element.append(strong, small);
            calendarGrid.appendChild(element);
        }
    }


    /* =========================================
       12. DAY VIEW
    ========================================= */

    function renderSingleDay(date) {

        if (calendarTitle) {
            calendarTitle.textContent = formatGregorianDate(date);
        }

        const information = document.createElement("div");

        information.style.gridColumn = "1 / -1";
        information.style.padding = "25px";
        information.style.textAlign = "center";

        const heading = document.createElement("h2");
        heading.textContent = formatEthiopianDate(date);

        const gregorian = document.createElement("p");
        gregorian.textContent = formatGregorianDate(date);

        const holiday = document.createElement("p");
        holiday.textContent =
            getHolidayName(date) || "No holiday today";

        information.append(heading, gregorian, holiday);

        calendarGrid.appendChild(information);

        tasks.filter(task => task.date === dateKey(date))
            .forEach(task => {

                const item = document.createElement("div");

                item.className = "calendar-date";
                item.style.gridColumn = "1 / -1";
                item.textContent = task.title;

                calendarGrid.appendChild(item);
            });
    }


    /* =========================================
       13. YEAR VIEW
    ========================================= */

    function renderYearView() {

        if (calendarType.value === "ethiopian") {

            const year = getEthiopianDate(selectedDate).year;

            if (calendarTitle) {
                calendarTitle.textContent = `Ethiopian Year ${year}`;
            }

            monthsEthiopian.forEach((month, index) => {

                const button = document.createElement("button");

                button.className = "calendar-date";
                button.textContent = month;

                button.addEventListener("click", () => {

                    selectedDate = ethiopianToGregorian(
                        year, index + 1, 1
                    );

                    calendarView.value = "month";
                    renderCalendar();
                });

                calendarGrid.appendChild(button);
            });

        } else {

            const year = selectedDate.getFullYear();

            if (calendarTitle) {
                calendarTitle.textContent = `Year ${year}`;
            }

            for (let month = 0; month < 12; month++) {

                const button = document.createElement("button");

                button.className = "calendar-date";

                button.textContent =
                    new Date(year, month, 1).toLocaleDateString(
                        "en-US",
                        { month: "long" }
                    );

                button.addEventListener("click", () => {

                    selectedDate = new Date(year, month, 1);

                    calendarView.value = "month";
                    renderCalendar();
                });

                calendarGrid.appendChild(button);
            }
        }
    }


    /* =========================================
       14. CALENDAR NAVIGATION
    ========================================= */

    addListener("prevMonth", "click", () => {

        if (calendarType.value === "ethiopian") {

            const et = getEthiopianDate(selectedDate);

            let month = et.month - 1;
            let year = et.year;

            if (month < 1) {
                month = 13;
                year--;
            }

            selectedDate =
                ethiopianToGregorian(year, month, 1);

        } else {

            selectedDate.setDate(1);
            selectedDate.setMonth(
                selectedDate.getMonth() - 1
            );
        }

        renderCalendar();
    });


    addListener("nextMonth", "click", () => {

        if (calendarType.value === "ethiopian") {

            const et = getEthiopianDate(selectedDate);

            let month = et.month + 1;
            let year = et.year;

            if (month > 13) {
                month = 1;
                year++;
            }

            selectedDate =
                ethiopianToGregorian(year, month, 1);

        } else {

            selectedDate.setDate(1);
            selectedDate.setMonth(
                selectedDate.getMonth() + 1
            );
        }

        renderCalendar();
    });


    addListener("todayBtn", "click", () => {
        selectedDate = new Date();
        renderCalendar();
    });


    if (calendarType) {
        calendarType.addEventListener("change", renderCalendar);
    }

    if (calendarView) {
        calendarView.addEventListener("change", renderCalendar);
    }


    /* =========================================
       15. ADD TASK BUTTON
    ========================================= */

    addListener("addTaskBtn", "click", () => {

        const title = prompt("Enter your task:");

        if (!title || !title.trim()) return;

        const dateInput = prompt(
            "Enter date (YYYY-MM-DD), or leave empty for today:"
        );

        let date = new Date();

        if (dateInput) {

            const parsed = new Date(dateInput + "T12:00:00");

            if (
                !Number.isFinite(parsed.getTime()) ||
                dateKey(parsed) !== dateInput
            ) {
                alert("Invalid date. Use YYYY-MM-DD.");
                return;
            }

            date = parsed;
        }

        const priority = prompt(
            "Priority: high, medium or low",
            "medium"
        );

        const cleanPriority = (priority || "").toLowerCase();

        if (!["high", "medium", "low"].includes(cleanPriority)) {
            alert("Enter high, medium or low.");
            return;
        }

        addTask(title.trim(), date, cleanPriority);
    });


    /* =========================================
       16. DISPLAY TASKS
    ========================================= */

    function renderTasks() {

        const taskList = $("taskList");

        if (!taskList) return;

        taskList.innerHTML = "";

        const searchInput = $("taskSearch");
        const filterInput = $("taskFilter");

        const search = searchInput
            ? searchInput.value.toLowerCase()
            : "";

        const filter = filterInput
            ? filterInput.value
            : "all";

        const filteredTasks = tasks.filter(task => {

            const matchesSearch =
                task.title.toLowerCase().includes(search);

            let matchesFilter = true;

            if (filter === "pending") {
                matchesFilter = !task.completed;
            }

            if (filter === "completed") {
                matchesFilter = task.completed;
            }

            if (["high", "medium", "low"].includes(filter)) {
                matchesFilter = task.priority === filter;
            }

            return matchesSearch && matchesFilter;
        });


        if (filteredTasks.length === 0) {

            taskList.innerHTML = `
                <div class="empty-message">
                    <i class="fa-solid fa-clipboard-list"></i>
                    <p>No matching tasks found.</p>
                </div>
            `;

            return;
        }


        filteredTasks.forEach(task => {

            const item = document.createElement("div");

            item.className = "task-item";

            if (task.completed) {
                item.classList.add("completed");
            }

            const details = document.createElement("div");
            details.style.flex = "1";

            const checkbox = document.createElement("input");

            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            checkbox.addEventListener("change", () => {

                task.completed = checkbox.checked;

                saveTasks();
                renderTasks();
                updateTaskCount();
            });

            const title = document.createElement("strong");
            title.textContent = task.title;

            const information = document.createElement("p");

            information.textContent =
                `Date: ${task.date} | Priority: ${task.priority}`;

            details.append(checkbox, title, information);

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editButton = document.createElement("button");

            editButton.innerHTML =
                '<i class="fa-solid fa-pen"></i>';

            editButton.setAttribute("aria-label", "Edit task");

            editButton.addEventListener("click", () => {

                const newTitle = prompt("Edit task:", task.title);

                if (newTitle && newTitle.trim()) {

                    task.title = newTitle.trim();

                    saveTasks();
                    renderTasks();
                }
            });

            const deleteButton = document.createElement("button");

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash"></i>';

            deleteButton.setAttribute("aria-label", "Delete task");

            deleteButton.addEventListener("click", () => {

                if (confirm("Delete this task?")) {

                    tasks = tasks.filter(
                        item => item.id !== task.id
                    );

                    saveTasks();
                    renderTasks();
                    updateTaskCount();
                    renderCalendar();
                }
            });

            actions.append(editButton, deleteButton);
            item.append(details, actions);

            taskList.appendChild(item);
        });
    }


    /* =========================================
       17. TASK SEARCH AND FILTER
    ========================================= */

    addListener("taskSearch", "input", renderTasks);
    addListener("taskFilter", "change", renderTasks);


    /* =========================================
       18. TASK COUNT
    ========================================= */

    function updateTaskCount() {

        setText(
            "taskCount",
            tasks.filter(task => !task.completed).length
        );
    }


    /* =========================================
       19. HOLIDAYS DISPLAY
    ========================================= */

    function renderHolidays() {

        const holidayList = $("holidayList");

        if (!holidayList) return;

        holidayList.innerHTML = "";

        holidays.forEach(holiday => {

            const item = document.createElement("div");
            item.className = "holiday-item";

            const title = document.createElement("h3");
            title.textContent = holiday.name;

            const amharic = document.createElement("p");
            amharic.textContent = holiday.nameAm;

            const date = document.createElement("p");

            date.textContent =
                `${monthsEthiopian[holiday.month - 1]} ${holiday.day}`;

            item.append(title, amharic, date);

            holidayList.appendChild(item);
        });

        setText("eventCount", holidays.length);
    }


    /* =========================================
       20. DATE CONVERTER
    ========================================= */

    const conversionType = $("conversionType");
    const conversionDate = $("conversionDate");
    const conversionResult = $("conversionResult");


    function updateConverterInput() {

        if (!conversionType || !conversionDate) return;

        if (conversionType.value === "ethiopian") {

            conversionDate.type = "text";

            conversionDate.placeholder =
                "YYYY-MM-DD (Ethiopian date)";

        } else {

            conversionDate.type = "date";
            conversionDate.placeholder = "";
        }
    }


    addListener("conversionType", "change", updateConverterInput);


    addListener("convertBtn", "click", () => {

        if (!conversionDate || !conversionType || !conversionResult) {
            return;
        }

        const value = conversionDate.value;

        if (!value) {
            alert("Please enter a date.");
            return;
        }

        try {

            const parts = value.split("-").map(Number);

            if (
                parts.length !== 3 ||
                !parts.every(Number.isInteger)
            ) {
                throw new Error("Use YYYY-MM-DD.");
            }

            let result;

            if (conversionType.value === "ethiopian") {

                const [year, month, day] = parts;

                result = ethiopianToGregorian(
                    year, month, day
                );

                conversionResult.textContent =
                    `${monthsEthiopian[month - 1]} ${day}, ${year} = ` +
                    formatGregorianDate(result);

            } else {

                const [year, month, day] = parts;

                result = new Date(year, month - 1, day);

                if (
                    result.getFullYear() !== year ||
                    result.getMonth() !== month - 1 ||
                    result.getDate() !== day
                ) {
                    throw new Error("Invalid Gregorian date.");
                }

                conversionResult.textContent =
                    `${formatGregorianDate(result)} = ` +
                    formatEthiopianDate(result);
            }

        } catch (error) {

            conversionResult.textContent = error.message;
        }
    });


    /* =========================================
       21. LANGUAGE TRANSLATIONS
    ========================================= */

    const translations = {

        en: {
            dashboard: "Dashboard",
            calendar: "My Calendar",
            converter: "Date Converter",
            holidays: "Holidays",
            tasks: "My Tasks",
            search: "Search & Filter",
            profile: "My Profile",
            settings: "Settings",
            welcome: "Welcome, Genet Gashaw!",
            explore: "Explore Calendar"
        },

        am: {
            dashboard: "ዳሽቦርድ",
            calendar: "የእኔ ቀን መቁጠሪያ",
            converter: "የቀን መቀየሪያ",
            holidays: "በዓላት",
            tasks: "የእኔ ተግባራት",
            search: "ፍለጋ እና ማጣሪያ",
            profile: "የእኔ መገለጫ",
            settings: "ቅንብሮች",
            welcome: "እንኳን ደህና መጡ ገነት ጋሻው!",
            explore: "ቀን መቁጠሪያውን ይመልከቱ"
        },

        aa: {
            dashboard: "Dashboard",
            calendar: "Calendar",
            converter: "Date Converter",
            holidays: "Holidays",
            tasks: "My Tasks",
            search: "Search & Filter",
            profile: "My Profile",
            settings: "Settings",
            welcome: "Welcome, Genet Gashaw!",
            explore: "Explore Calendar"
        },

        om: {
            dashboard: "Daashboordii",
            calendar: "Kaalaandarii Koo",
            converter: "Jijjiirraa Guyyaa",
            holidays: "Ayyaana",
            tasks: "Hojiiwwan Koo",
            search: "Barbaadi fi Calali",
            profile: "Piroofaayilii Koo",
            settings: "Qindaa'ina",
            welcome: "Baga Nagaan Dhuftan, Genet Gashaw!",
            explore: "Kaalaandarii Ilaali"
        },

        so: {
            dashboard: "Bogga Hore",
            calendar: "Jadwalkayga",
            converter: "Beddelka Taariikhda",
            holidays: "Fasaxyada",
            tasks: "Hawlahayga",
            search: "Raadi oo Kala Shaandhee",
            profile: "Astaantayda",
            settings: "Dejinta",
            welcome: "Soo Dhawoow, Genet Gashaw!",
            explore: "Eeg Jadwalka"
        },

        ar: {
            dashboard: "لوحة التحكم",
            calendar: "تقويمي",
            converter: "تحويل التاريخ",
            holidays: "العطلات",
            tasks: "مهامي",
            search: "بحث وتصفية",
            profile: "ملفي الشخصي",
            settings: "الإعدادات",
            welcome: "مرحباً، Genet Gashaw!",
            explore: "استكشف التقويم"
        }
    };


    function changeLanguage(language) {

        currentLanguage = translations[language]
            ? language
            : "en";

        const t = translations[currentLanguage];

        const keys = [
            "dashboard", "calendar", "converter",
            "holidays", "tasks", "search",
            "profile", "settings"
        ];

        document.querySelectorAll(".nav-link")
            .forEach((link, index) => {

                const icon = link.querySelector("i");

                if (icon && t[keys[index]]) {

                    link.innerHTML = "";

                    link.appendChild(icon);

                    link.appendChild(
                        document.createTextNode(" " + t[keys[index]])
                    );
                }
            });

        const welcome = document.querySelector(".welcome-text h1");

        if (welcome) {
            welcome.textContent = t.welcome;
        }

        const exploreButton =
            document.querySelector(".welcome-section .primary-btn");

        if (exploreButton) {
            exploreButton.innerHTML =
                '<i class="fa-solid fa-calendar-days"></i> ' +
                t.explore;
        }

        document.documentElement.lang = currentLanguage;

        document.documentElement.dir =
            currentLanguage === "ar" ? "rtl" : "ltr";

        renderCalendar();
        updateDashboardDates();
    }


    addListener("languageSelect", "change", event => {

        changeLanguage(event.target.value);

        const settingsLanguage = $("settingsLanguage");

        if (settingsLanguage) {
            settingsLanguage.value = event.target.value;
        }
    });


    addListener("settingsLanguage", "change", event => {

        changeLanguage(event.target.value);

        const languageSelect = $("languageSelect");

        if (languageSelect) {
            languageSelect.value = event.target.value;
        }
    });


    /* =========================================
       22. GLOBAL SEARCH
    ========================================= */

    function globalSearch() {

        const searchInput = $("globalSearch");
        const results = $("searchResults");

        if (!searchInput || !results) return;

        const query = searchInput.value.trim().toLowerCase();

        results.innerHTML = "";

        if (!query) {
            results.textContent =
                "Please enter something to search.";
            return;
        }

        const matchingTasks = tasks.filter(task =>
            task.title.toLowerCase().includes(query)
        );

        const matchingHolidays = holidays.filter(holiday =>
            holiday.name.toLowerCase().includes(query) ||
            holiday.nameAm.includes(query)
        );

        const heading = document.createElement("h3");
        heading.textContent = "Search Results";

        results.appendChild(heading);

        matchingTasks.forEach(task => {

            const item = document.createElement("p");

            item.textContent =
                `Task: ${task.title} (${task.date})`;

            results.appendChild(item);
        });

        matchingHolidays.forEach(holiday => {

            const item = document.createElement("p");

            item.textContent = `Holiday: ${holiday.name}`;

            results.appendChild(item);
        });

        if (
            matchingTasks.length === 0 &&
            matchingHolidays.length === 0
        ) {
            results.textContent = "No results found.";
        }
    }


    addListener("globalSearchBtn", "click", globalSearch);

    addListener("globalSearch", "keydown", event => {

        if (event.key === "Enter") {
            globalSearch();
        }
    });


    /* =========================================
       23. EXPLORE CALENDAR BUTTON
    ========================================= */

    addListener("goCalendar", "click", () => {

        const calendar = $("calendar");

        if (calendar) {
            calendar.scrollIntoView({
                behavior: "smooth"
            });
        }
    });


    /* =========================================
       24. SIDEBAR NAVIGATION
    ========================================= */

    document.querySelectorAll(".nav-link")
        .forEach(link => {

            link.addEventListener("click", () => {

                document.querySelectorAll(".nav-link")
                    .forEach(item =>
                        item.classList.remove("active")
                    );

                link.classList.add("active");
            });
        });


    /* =========================================
       25. INITIALIZE APPLICATION
    ========================================= */

    function initializeCalendar() {

        removeDashboardHeading();

        updateDashboardDates();

        renderCalendar();

        renderTasks();

        renderHolidays();

        updateTaskCount();

        updateConverterInput();

        console.log(
            "Ethiopian Calendar successfully initialized!"
        );

        console.log("Developer: " + userProfile.name);

        console.log("User ID: " + userProfile.id);

        console.log("Country: " + userProfile.country);
    }

    initializeCalendar();

});
