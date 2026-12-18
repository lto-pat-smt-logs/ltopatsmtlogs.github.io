const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyLEOvHphbeF6jF6pxmGLbzEEVgib07q8aQIRpGhHsExzXB6Kh0ykrVcD_GZRF6fyMC/exec";
const APP_BUILD_VERSION = "20261218v182";
const OFF_DATES_STORAGE_KEY = "LTO_TOGGLED_OFF_DATES_2026";
const SETTINGS_STORAGE_KEY = "LTO_CPAO_SETTINGS_2026";
const CUSTOM_ACCOMPLISHMENTS_KEY = "LTO_CPAO_ACCOMPLISHMENTS_2026";
const LAST_WORKING_ADD_ACTION_KEY = "LTO_WORKING_ADD_ACTION_V1";
const LAST_WORKING_UPDATE_ACTION_KEY = "LTO_WORKING_UPDATE_ACTION_V1";
const LAST_WORKING_SAVE_SETTINGS_ACTION_KEY = "LTO_WORKING_SAVE_SETTINGS_ACTION_V1";
const LAST_WORKING_GET_SETTINGS_ACTION_KEY = "LTO_WORKING_GET_SETTINGS_ACTION_V1";
const LAST_CLOUD_SETTINGS_TS_KEY = "LTO_LAST_CLOUD_SETTINGS_TS_V1";
const LAST_DEPLOYED_SCRIPT_URL_KEY = "LTO_DEPLOYED_SCRIPT_URL_V1";
const PENDING_SYNC_QUEUE_KEY = "LTO_PENDING_SYNC_QUEUE_V1";
const PENDING_SETTINGS_SYNC_KEY = "LTO_PENDING_SETTINGS_SYNC_KEY";
const LAST_HANDLED_SUPER_SYNC_AT_KEY = "LTO_LAST_HANDLED_SUPER_SYNC_AT_V1";
const LAST_HANDLED_FORCE_RELOAD_AT_KEY = "LTO_LAST_HANDLED_FORCE_RELOAD_AT_V1";
const FORCE_RELOAD_BROADCAST_KEY = "LTO_FORCE_RELOAD_BROADCAST_V1";

function getTabHandledForceReloadTs() {
    try {
        const s = Number(sessionStorage.getItem(LAST_HANDLED_FORCE_RELOAD_AT_KEY) || 0);
        if (s > 0) return s;
    } catch (e) {}
    return Number(localStorage.getItem(LAST_HANDLED_FORCE_RELOAD_AT_KEY) || 0);
}

function setTabHandledForceReloadTs(ts) {
    const val = String(Number(ts || 0));
    try { sessionStorage.setItem(LAST_HANDLED_FORCE_RELOAD_AT_KEY, val); } catch (e) {}
    try { localStorage.setItem(LAST_HANDLED_FORCE_RELOAD_AT_KEY, val); } catch (e) {}
}

const TIMER_24H_DURATION_MS = 24 * 60 * 60 * 1000;
const TIMER_24H_CHECK_INTERVAL_MS = 60 * 1000;

const OFFICIAL_ROLE_RANKS = [
    "Regional Director",
    "Assistant Secretary",
    "Executive Director",
    "Officer-In-Charge",
    "Head",
    "Division Chief",
    "Chief"
];

const REPORT_SIGNATORIES = [
    { name: "JANZEN HUWEE N. BALTORES", designation: "Public Relations Officer I" },
    { name: "JHOVAN JAPHET C. TALLEDO", designation: "Public Relations Officer I" },
    { name: "MICHELLE B. LLANERA", designation: "Public Relations Officer II" }
];

const CATEGORY_GROUPS = [
    "Licenses and Permits",
    "Vehicle Registration",
    "Law Enforcement",
    "Intelligence and Investigation Division (IID)",
    "Land Transportation Management System",
    "Client Feedbacks",
    "Other concerns"
];

const DEFAULT_REPORT_COLUMNS = {
    hdrTop10: "TOP 10 CONCERNS / ISSUES",
    colTopRank: "RANK",
    colTopConcern: "CONCERN / ISSUE",
    colTopCount: "COUNT (%)",

    hdrCategoryPortal: "SUMMARY OF ISSUES / CONCERNS AND OTHER VARIABLES PER PORTAL",
    colCatGroup: "CATEGORY GROUP",
    colCatName: "CONCERN CATEGORY",
    colCatPortals: "PORTALS",
    colCatTotal: "TOTAL",

    hdrPortalStatus: "SUMMARY OF ISSUES / CONCERNS AND OTHER VARIABLES PER PORTAL (STATUS & RESPONSE RATE)",
    colPortalName: "PORTAL",
    colAck: "ACKNOWLEDGED",
    colRes: "RESOLVED",
    colPend: "PENDING",
    colRate: "RESPONSE RATE (%)",

    hdrRegionalEndorsed: "TOTAL CONCERNS ENDORSED TO REGIONAL OFFICES",
    colRegOffice: "REGIONAL OFFICE",
    colRegTotal: "TOTAL ENDORSED",
    colRegResolved: "RESOLVED",
    colRegPending: "PENDING",

    hdrCoEndorsed: "TOTAL CONCERNS ENDORSED TO CENTRAL OFFICE",
    colCoOffice: "OFFICE"
};

const STANDARD_ENDORSEMENT_TEMPLATE_FIELDS = {
    headerRepublic: "Republic of the Philippines",
    headerDepartment: "Department of Transportation",
    headerAgency: "LAND TRANSPORTATION OFFICE",
    headerOffice: "",
    logo1Url: "",
    logo2Url: "",
    logo3Url: "",
    logoAlignment: "left",
    headerTextAlign: "left",
    headerSpacing: "standard",
    logoOffsetX: 0,
    logoOffsetY: 0,
    logoSizePx: 48,
    letterDate: "{todayDate}",
    salutation: "Dear <strong>{salutationTitle} {chiefLastName},</strong>",
    opening: "This is to respectfully refer to your Office the <strong>{ticketSubjectTerm}</strong> {briefDescription}, filed by {complainantName}, lodged through {platform}{forwardedClause} on {dateReceivedFormatted}. Please see the attached file for your reference.",
    showCause: "Without prejudice to the exercise of your Office's authority, should the complaint be found to have sufficient merit, the issuance of the appropriate Show Cause Order may be considered in accordance with existing laws, rules, regulations, and applicable LTO issuances.",
    deadline: "Pursuant to the operational guidelines, and the provisions stated in Section 8 (Accountability of Heads of Offices and Agencies) of Republic Act No. 11032 or the Ease of Doing Business and Efficient Government Service Delivery (EODB EGSD) Act of 2018, we would like to respectfully request your office <strong>to respond on {dueDate} or within (20) twenty working days from the date this letter was received</strong> citing the Ticket Reference No. <strong>{ticketRefNo}</strong>.",
    furnishedReq: "In addition, we kindly request that a copy of your response or action taken be furnished to the client and to the Offices listed below for monitoring and record-keeping purposes.\n\nFor your information and action deemed necessary.",
    closing: "Very Respectfully Yours,",
    sigName: "MARY MAY M. JACOB",
    sigTitle: "Head, LTO Strategic Communications",
    sigOffice: "Central – Public Assistance Office",
    copyFurnished: [
        "CENTRAL PUBLIC ASSISTANCE OFFICE | This Office | ltoco.feedback@gmail.com",
        "RDMPAO | {officeName} | {rdmpaoEmail}",
        "{complainantName} | Complainant | {complainantEmail}"
    ].join("\n")
};

let currentUser = {
    username: "admin36",
    role: "Super Admin",
    name: "Admin 36",
    adminNo: "ADMIN 36",
    logColor: "#9a4e2a",
    canReports: true,
    canDeleteLogs: true,
    canManageUsers: true,
    canAccessSettings: true
};

let pendingTicketSubmission = null;
let editingTicketOriginalState = null;
let lastTicketModalDraft = null;
let lastEndorseModalDraft = null;
let selectedDirectoryIndex = 0;
let activeOfficialsRegionIndex = 0;
let activeTemplateInputField = null;
let isEndorseLetterEditing = false;
let isReportPreviewEditing = false;
let isAccomplishmentPreviewEditing = false;
let isSavingTicket = false;
let isFlushingSyncQueue = false;
let hasShownScriptActionNotice = false;
let customAccomplishments = [];

// Enhanced Settings UI state
let activeSettingsSection = "all";
let settingsHasUnsavedChanges = false;
let settingsSnapshotBeforeEdit = null;
let lastSettingsSavedAt = null;

document.addEventListener("focusin", (e) => {
    if (e.target && e.target.classList && e.target.classList.contains("tpl-form-field")) {
        activeTemplateInputField = e.target;
    }
});

let AppState = {
    tickets: [],
    users: [],
    directory: [
        { code: "RO1", office: "Regional Office 1", chief: "ATTY. NESTOR V. FERNANDEZ II", position: "Regional Director", address: "San Fernando, La Union", number: "(072) 888-1234", email: "roi@lto.gov.ph", officials: [] },
        { code: "RO2", office: "Regional Office 2", chief: "ENGR. SWANSON R. TIONG", position: "Regional Director", address: "Tuguegarao City, Cagayan", number: "(078) 844-5678", email: "ro2@lto.gov.ph", officials: [] },
        { code: "RO3", office: "Regional Office 3", chief: "ATTY. CLEMENTE G. SAPLALA", position: "Regional Director", address: "City of San Fernando, Pampanga", number: "(045) 961-1111", email: "ro3@lto.gov.ph", officials: [] },
        { code: "RO4A", office: "Regional Office 4-A", chief: "ELMER J. DECENA", position: "Regional Director", address: "Lipa City, Batangas", number: "(043) 756-2222", email: "dmsacltocalabarzon@gmail.com", officials: [] },
        { code: "RO4B", office: "Regional Office 4-B", chief: "MARIETTA R. OLAN", position: "Regional Director", address: "Quezon City", number: "(02) 921-3333", email: "ro4b@lto.gov.ph", officials: [] },
        { code: "RO5", office: "Regional Office 5", chief: "NOEL L. TRAJANO", position: "Regional Director", address: "Rawis, Legazpi City", number: "(052) 480-4444", email: "ro5@lto.gov.ph", officials: [] },
        { code: "RO6", office: "Regional Office 6", chief: "ROLANDO P. RAMOS", position: "Regional Director", address: "Iloilo City", number: "(033) 337-5555", email: "ro6@lto.gov.ph", officials: [] },
        { code: "RO7", office: "Regional Office 7", chief: "MENCHU J. ESTRADA", position: "Regional Director", address: "Cebu City", number: "(032) 254-6666", email: "ro7@lto.gov.ph", officials: [] },
        { code: "RO8", office: "Regional Office 8", chief: "RODOLFO C. DEL ROSARIO", position: "Regional Director", address: "Tacloban City", number: "(053) 321-7777", email: "ro8@lto.gov.ph", officials: [] },
        { code: "RO9", office: "Regional Office 9", chief: "AMINA D. BACARAT", position: "Regional Director", address: "Zamboanga City", number: "(062) 991-8888", email: "ro9@lto.gov.ph", officials: [] },
        { code: "RO10", office: "Regional Office 10", chief: "JOANNA R. DIMAANO", position: "Regional Director", address: "Cagayan de Oro City", number: "(088) 857-9999", email: "ro10@lto.gov.ph", officials: [] },
        { code: "RO11", office: "Regional Office 11", chief: "ELMA R. GOMEZ", position: "Regional Director", address: "Davao City", number: "(082) 224-0000", email: "ro11@lto.gov.ph", officials: [] },
        { code: "RO12", office: "Regional Office 12", chief: "MACARIO B. GONZALES", position: "Regional Director", address: "Koronadal City", number: "(083) 228-1111", email: "ro12@lto.gov.ph", officials: [] },
        { code: "CARAGA", office: "CARAGA Region", chief: "LIZA B. BUENAVENTURA", position: "Regional Director", address: "Butuan City", number: "(085) 341-2222", email: "caraga@lto.gov.ph", officials: [] },
        { code: "NCR", office: "National Capital Region (NCR)", chief: "JUAN DELA CRUZ", position: "Regional Director", address: "East Ave., Quezon City", number: "(02) 921-4321", email: "ncr@lto.gov.ph", officials: [] },
        { code: "NIR", office: "Negros Island Region (NIR)", chief: "ANTONIO V. GOMEZ", position: "Regional Director", address: "Bacolod City", number: "(034) 433-5544", email: "nir@lto.gov.ph", officials: [] }
    ],
    settings: {
        enableResponderClipboard: true,
        enableFollowupsTab: true,
        pauseLogsLogging: false,
        categoryGroups: {
            "Licenses and Permits": [],
            "Vehicle Registration": [],
            "Law Enforcement": [],
            "Intelligence and Investigation Division (IID)": [],
            "Land Transportation Management System": [],
            "Client Feedbacks": [],
            "Other concerns": []
        },
        categories: [],
        ticketTypes: [
            "Simple (Request for Information, Feedback, etc.)",
            "Complex (Needs verification)",
            "Highly Technical (Endorsement)"
        ],
        actionsTaken: [
            "Answered",
            "Answered/Endorsed to Region 4A",
            "Waiting for further information /documents needed from the client"
        ],
        statuses: [
            "Closed",
            "Pending"
        ],
        platforms: [
            { name: "FACEBOOK", autoGen: true, prefix: "CPAO" },
            { name: "IMKC", autoGen: true, prefix: "IMKC" },
            { name: "CDMPAO", autoGen: true, prefix: "CPAO" },
            { name: "LTO MAILBOX", autoGen: true, prefix: "CPAO" },
            { name: "ARTA", autoGen: false, prefix: "ARTA" },
            { name: "8888", autoGen: false, prefix: "8888" },
            { name: "PACe", autoGen: false, prefix: "PACE" },
            { name: "CCB", autoGen: false, prefix: "CCB" }
        ],
        customFields: [],
        endorsementForm: { ...STANDARD_ENDORSEMENT_TEMPLATE_FIELDS },
        endorsementDocxTemplateHtml: '',
        endorsementDocxFileName: '',
        userPortalSchedules: {},
        pendingTicketEdits: [],
        editApprovalNotifications: [],
        reportColumns: { ...DEFAULT_REPORT_COLUMNS },
        reportConfig: {
            republic: "Republic of the Philippines",
            department: "Department of Transportation",
            agency: "LAND TRANSPORTATION OFFICE",
            office: "Central Public Assistance Office (CPAO)",
            title: "EXECUTIVE RESOLUTION & PORTAL PERFORMANCE REPORT",
            logo1Url: "",
            logo2Url: "",
            logo3Url: "",
            logoAlignment: "left",
            headerTextAlign: "center",
            headerSpacing: "standard",
            showRepublic: true,
            showDepartment: true,
            notedName: "MARY MAY M. JACOB",
            notedDesig: "Head, LTO COMMS/CPAO"
        },
        preferences: {
            systemName: "LTO Central Public Assistance Office",
            systemSubtitle: "Central Public Assistance Office (CPAO) • Complaint & Ticket Resolution Portal",
            colorMode: "dark",
            accentTheme: "sky",
            denseTableMode: false,
            autoRefreshSeconds: 2,
            defaultViewScope: "my",
            enable24hAlerts: true,
            strictTicketOwnership: true
        },
        notifications: {
            toastAlerts: true,
            overdue24hBanner: true,
            syncErrorAlerts: true,
            soundChime: false
        },
        security: {
            idleTimeoutMinutes: 20,
            clearSessionOnUnload: true,
            requireReauthForBulkDelete: true
        },
        integrations: {
            appsScriptUrl: APPS_SCRIPT_URL,
            usersWorksheetName: "Users",
            logsWorksheetName: "PAT/SMT LOGS (WEBAPP)",
            autoMonthlyTabs: true,
            autoQueueOfflineWrites: true,
            yearlySpreadsheets: {}
        }
    },
    templates: [
        { title: "STANDARD GREETING", text: "Good day! Thank you for reaching out to the LTO Central Public Assistance Office." }
    ],
    toggledOffDates: []
};

let calcCurrentYear = 2026;
let calcCurrentMonth = 4;
let pickerViewYear = 2026;
let pickerViewMonth = 10;

/* ============================================================================
   LIGHT / DARK THEME MODE HELPERS
   ============================================================================ */

function getCurrentColorMode() {
    try {
        const userKey = "LTO_USER_COLOR_MODE_" + String(currentUser?.username || "default").trim().toLowerCase();
        const localMode = localStorage.getItem(userKey);
        if (localMode === "light" || localMode === "dark") return localMode;
    } catch (e) {}
    const mode = String(AppState.settings?.preferences?.colorMode || "dark").toLowerCase().trim();
    return mode === "light" ? "light" : "dark";
}

function applySystemBranding() {
    const pref = AppState.settings?.preferences || {};
    let sysName = String(pref.systemName || "LTO Central Public Assistance Office").trim() || "LTO Central Public Assistance Office";
    if (/^(?:LTO\s+)?PAT\/SMT(?:\s+Logs)?(?:\s+System)?$/i.test(sysName)) {
        sysName = "LTO Central Public Assistance Office";
        if (AppState.settings?.preferences) AppState.settings.preferences.systemName = "LTO Central Public Assistance Office";
    }
    const sysSubtitle = String(pref.systemSubtitle || "Central Public Assistance Office (CPAO) • Complaint & Ticket Resolution Portal").trim();
    const titleEl = document.getElementById("headerSystemTitle");
    const subEl = document.getElementById("headerSystemSubtitle");
    const logoImg = document.getElementById("headerSystemLogoImg");
    if (logoImg) {
        if (!window.__ltoDefaultLogoSrc) {
            window.__ltoDefaultLogoSrc = logoImg.getAttribute("src") || logoImg.src || "";
        }
        const customLogo = String(pref.systemLogoUrl || "").trim();
        logoImg.src = customLogo || window.__ltoDefaultLogoSrc;
    }
    if (titleEl) titleEl.textContent = sysName;
    if (subEl && sysSubtitle) subEl.textContent = sysSubtitle;
    document.title = sysName;
}

function renderSystemLogoPreview() {
    const prev = document.getElementById("cfgPrefSystemLogoPreview");
    if (!prev) return;
    const customLogo = String(AppState.settings?.preferences?.systemLogoUrl || "").trim();
    const fallbackSrc = window.__ltoDefaultLogoSrc || document.getElementById("headerSystemLogoImg")?.getAttribute("src") || "";
    prev.src = customLogo || fallbackSrc;
}

function handleSystemLogoUpload(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDim = 160;
            const scale = Math.max(img.width, img.height) > maxDim ? (maxDim / Math.max(img.width, img.height)) : 1;
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL("image/png", 0.9);
            if (!AppState.settings.preferences) AppState.settings.preferences = {};
            AppState.settings.preferences.systemLogoUrl = dataUrl;
            persistLocalSettingsCache();
            applySystemBranding();
            renderSystemLogoPreview();
            saveAllSettingsToCloud(true);
            showToast("System logo updated and saved to cloud.");
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

function removeSystemLogo() {
    if (!AppState.settings.preferences) AppState.settings.preferences = {};
    AppState.settings.preferences.systemLogoUrl = "";
    const inp = document.getElementById("cfgPrefSystemLogoFile");
    if (inp) inp.value = "";
    persistLocalSettingsCache();
    applySystemBranding();
    renderSystemLogoPreview();
    saveAllSettingsToCloud(true);
    showToast("System logo reset to default.");
}

function applyThemeMode(mode) {
    const normalized = String(mode || "dark").toLowerCase().trim() === "light" ? "light" : "dark";
    if (!AppState.settings.preferences) AppState.settings.preferences = {};
    AppState.settings.preferences.colorMode = normalized;

    document.documentElement.setAttribute("data-theme", normalized);
    document.body.classList.toggle("light-mode", normalized === "light");

    const iconEl = document.getElementById("themeModeIcon");
    const labelEl = document.getElementById("themeModeLabel");
    if (normalized === "light") {
        if (iconEl) iconEl.textContent = "🌙";
        if (labelEl) labelEl.textContent = "Dark";
    } else {
        if (iconEl) iconEl.textContent = "☀️";
        if (labelEl) labelEl.textContent = "Light";
    }

    const modeSel = document.getElementById("cfgPrefColorMode");
    if (modeSel && modeSel.value !== normalized) {
        modeSel.value = normalized;
    }

    persistLocalSettingsCache();
}

function toggleThemeMode() {
    const nextMode = getCurrentColorMode() === "light" ? "dark" : "light";
    try {
        const userKey = "LTO_USER_COLOR_MODE_" + String(currentUser?.username || "default").trim().toLowerCase();
        localStorage.setItem(userKey, nextMode);
    } catch (e) {}
    applyThemeMode(nextMode);
    if (isSuperAdmin() || canUserAccessSettings()) {
        saveAllSettingsToCloud(true);
    }
    showToast(`Switched to ${nextMode === "light" ? "Light" : "Dark"} Mode.`);
}

function onThemeModeSelectChange(selectedMode) {
    applyThemeMode(selectedMode);
    onSettingsControlChange();
}

/* ============================================================================
   TICKET OWNERSHIP & PERMISSION HELPERS
   ============================================================================ */

function isTicketOwnedByCurrentUser(ticket) {
    if (!ticket || !currentUser) return false;
    const tAdminRaw = String(ticket.adminNo || "").trim().toLowerCase();
    const uAdminRaw = String(currentUser.adminNo || deriveOperatorAdminNo(currentUser) || "").trim().toLowerCase();
    const uUsername = String(currentUser.username || "").trim().toLowerCase();
    const uName = String(currentUser.name || "").trim().toLowerCase();
    const tCreatedBy = String(ticket.extraData?.createdByUsername || ticket.extraData?.operatorUsername || "").trim().toLowerCase();

    if (uUsername && tCreatedBy && tCreatedBy === uUsername) {
        return true;
    }

    const normDigits = (d) => d ? String(parseInt(d, 10)) : "";
    const tDigits = normDigits(tAdminRaw.replace(/\D/g, ""));
    const uDigits = normDigits((uAdminRaw || uUsername).replace(/\D/g, ""));

    if (uDigits && tDigits && uDigits === tDigits) {
        return true;
    }
    if (uAdminRaw && tAdminRaw === uAdminRaw) {
        return true;
    }
    if (uUsername && (tAdminRaw === uUsername || tAdminRaw === `operator ${uUsername}` || tAdminRaw === `admin ${uUsername}`)) {
        return true;
    }
    if (uName && tAdminRaw === uName) {
        return true;
    }
    return false;
}

function canMutateTicket(ticket) {
    if (!ticket) return false;
    if (isSuperAdmin() || isAdminTL()) return true;
    return isTicketOwnedByCurrentUser(ticket);
}

function canDeleteTicket(ticket) {
    if (!ticket) return false;
    return canUserDeleteLogs();
}

function canEndorseTicket(ticket) {
    if (!ticket) return false;
    if (isSuperAdmin() || isAdminTL()) return true;
    return isTicketOwnedByCurrentUser(ticket);
}

/* ============================================================================
   ENHANCED SETTINGS TAB: NAVIGATION, CONTROLS, VALIDATION & PERSISTENCE
   ============================================================================ */

function getDefaultSettingsObject() {
    return {
        enableResponderClipboard: true,
        enableFollowupsTab: true,
        pauseLogsLogging: false,
        categoryGroups: {
            "Licenses and Permits": [],
            "Vehicle Registration": [],
            "Law Enforcement": [],
            "Intelligence and Investigation Division (IID)": [],
            "Land Transportation Management System": [],
            "Client Feedbacks": [],
            "Other concerns": []
        },
        categories: [],
        ticketTypes: [
            "Simple (Request for Information, Feedback, etc.)",
            "Complex (Needs verification)",
            "Highly Technical (Endorsement)"
        ],
        actionsTaken: [
            "Answered",
            "Answered/Endorsed to Region 4A",
            "Waiting for further information /documents needed from the client"
        ],
        statuses: ["Closed", "Pending"],
        platforms: [
            { name: "FACEBOOK", autoGen: true, prefix: "CPAO" },
            { name: "IMKC", autoGen: true, prefix: "IMKC" },
            { name: "CDMPAO", autoGen: true, prefix: "CPAO" },
            { name: "LTO MAILBOX", autoGen: true, prefix: "CPAO" },
            { name: "ARTA", autoGen: false, prefix: "ARTA" },
            { name: "8888", autoGen: false, prefix: "8888" },
            { name: "PACe", autoGen: false, prefix: "PACE" },
            { name: "CCB", autoGen: false, prefix: "CCB" }
        ],
        customFields: [],
        endorsementForm: { ...STANDARD_ENDORSEMENT_TEMPLATE_FIELDS },
        reportColumns: { ...DEFAULT_REPORT_COLUMNS },
        reportConfig: {
            republic: "Republic of the Philippines",
            department: "Department of Transportation",
            agency: "LAND TRANSPORTATION OFFICE",
            office: "Central Public Assistance Office (CPAO)",
            title: "EXECUTIVE RESOLUTION & PORTAL PERFORMANCE REPORT",
            logo1Url: "",
            logo2Url: "",
            logo3Url: "",
            logoAlignment: "left",
            headerTextAlign: "center",
            headerSpacing: "standard",
            showRepublic: true,
            showDepartment: true,
            notedName: "MARY MAY M. JACOB",
            notedDesig: "Head, LTO COMMS/CPAO"
        },
        preferences: {
            systemName: "LTO Central Public Assistance Office",
            systemSubtitle: "Central Public Assistance Office (CPAO) • Complaint & Ticket Resolution Portal",
            colorMode: "dark",
            accentTheme: "sky",
            denseTableMode: false,
            autoRefreshSeconds: 2,
            defaultViewScope: "my",
            enable24hAlerts: true,
            strictTicketOwnership: true
        },
        notifications: {
            toastAlerts: true,
            overdue24hBanner: true,
            syncErrorAlerts: true,
            soundChime: false
        },
        security: {
            idleTimeoutMinutes: 20,
            clearSessionOnUnload: true,
            requireReauthForBulkDelete: true
        },
        integrations: {
            appsScriptUrl: APPS_SCRIPT_URL,
            usersWorksheetName: "Users",
            logsWorksheetName: "PAT/SMT LOGS (WEBAPP)",
            autoMonthlyTabs: true,
            autoQueueOfflineWrites: true,
            yearlySpreadsheets: {}
        }
    };
}

function getReportColumnsConfig() {
    const merged = {
        ...DEFAULT_REPORT_COLUMNS,
        ...(AppState.settings?.reportColumns || {})
    };
    if (!merged.hdrCoEndorsed || merged.hdrCoEndorsed === "TOTAL CONCERNS ENDORSED TO CO OFFICES") {
        merged.hdrCoEndorsed = "TOTAL CONCERNS ENDORSED TO CENTRAL OFFICE";
    }
    if (!merged.colCoOffice || String(merged.colCoOffice).trim().toUpperCase() === "CO OFFICE" || String(merged.colCoOffice).trim() === "Office") {
        merged.colCoOffice = "OFFICE";
    }
    return merged;
}

function readReportColumnsFromInputs() {
    const cur = getReportColumnsConfig();
    const valOrFallback = (id, fallback) => {
        const el = document.getElementById(id);
        if (!el) return fallback;
        const v = String(el.value || "").trim();
        return v || fallback;
    };
    return {
        hdrTop10: valOrFallback("cfgRepHdrTop10", cur.hdrTop10),
        colTopRank: valOrFallback("cfgRepColTopRank", cur.colTopRank),
        colTopConcern: valOrFallback("cfgRepColTopConcern", cur.colTopConcern),
        colTopCount: valOrFallback("cfgRepColTopCount", cur.colTopCount),

        hdrCategoryPortal: valOrFallback("cfgRepHdrCategoryPortal", cur.hdrCategoryPortal),
        colCatGroup: valOrFallback("cfgRepColCatGroup", cur.colCatGroup),
        colCatName: valOrFallback("cfgRepColCatName", cur.colCatName),
        colCatPortals: valOrFallback("cfgRepColCatPortals", cur.colCatPortals),
        colCatTotal: valOrFallback("cfgRepColCatTotal", cur.colCatTotal),

        hdrPortalStatus: valOrFallback("cfgRepHdrPortalStatus", cur.hdrPortalStatus),
        colPortalName: valOrFallback("cfgRepColPortalName", cur.colPortalName),
        colAck: valOrFallback("cfgRepColAck", cur.colAck),
        colRes: valOrFallback("cfgRepColRes", cur.colRes),
        colPend: valOrFallback("cfgRepColPend", cur.colPend),
        colRate: valOrFallback("cfgRepColRate", cur.colRate),

        hdrRegionalEndorsed: valOrFallback("cfgRepHdrRegionalEndorsed", cur.hdrRegionalEndorsed),
        colRegOffice: valOrFallback("cfgRepColRegOffice", cur.colRegOffice),
        colRegTotal: valOrFallback("cfgRepColRegTotal", cur.colRegTotal),
        colRegResolved: valOrFallback("cfgRepColRegResolved", cur.colRegResolved),
        colRegPending: valOrFallback("cfgRepColRegPending", cur.colRegPending),
        hdrCoEndorsed: valOrFallback("cfgRepHdrCoEndorsed", cur.hdrCoEndorsed),
        colCoOffice: valOrFallback("cfgRepColCoOffice", cur.colCoOffice)
    };
}

function populateReportColumnsInputs() {
    const rc = getReportColumnsConfig();
    const map = {
        cfgRepHdrTop10: rc.hdrTop10,
        cfgRepColTopRank: rc.colTopRank,
        cfgRepColTopConcern: rc.colTopConcern,
        cfgRepColTopCount: rc.colTopCount,

        cfgRepHdrCategoryPortal: rc.hdrCategoryPortal,
        cfgRepColCatGroup: rc.colCatGroup,
        cfgRepColCatName: rc.colCatName,
        cfgRepColCatPortals: rc.colCatPortals,
        cfgRepColCatTotal: rc.colCatTotal,

        cfgRepHdrPortalStatus: rc.hdrPortalStatus,
        cfgRepColPortalName: rc.colPortalName,
        cfgRepColAck: rc.colAck,
        cfgRepColRes: rc.colRes,
        cfgRepColPend: rc.colPend,
        cfgRepColRate: rc.colRate,

        cfgRepHdrRegionalEndorsed: rc.hdrRegionalEndorsed,
        cfgRepColRegOffice: rc.colRegOffice,
        cfgRepColRegTotal: rc.colRegTotal,
        cfgRepColRegResolved: rc.colRegResolved,
        cfgRepColRegPending: rc.colRegPending
    };
    Object.keys(map).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = map[id] || "";
    });
}

function resetReportColumnsToDefault() {
    AppState.settings.reportColumns = { ...DEFAULT_REPORT_COLUMNS };
    populateReportColumnsInputs();
    persistLocalSettingsCache();
    markSettingsDirty(true);
    if (document.getElementById("viewReports")?.style.display !== "none") {
        generateReport();
    }
    showToast("Report column names and headers reset to default.");
}

function setSettingsFeedbackBanner(message, state = "idle") {
    const el = document.getElementById("settingsFeedbackBanner");
    if (!el) return;
    if (!message) {
        el.className = "hidden px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between gap-2";
        el.innerHTML = "";
        return;
    }
    const map = {
        saving: "bg-sky-950/70 border-sky-700/70 text-sky-200",
        success: "bg-emerald-950/70 border-emerald-700/70 text-emerald-200",
        error: "bg-rose-950/70 border-rose-700/70 text-rose-200",
        dirty: "bg-amber-950/70 border-amber-600/70 text-amber-200",
        idle: "bg-slate-900 border-slate-800 text-slate-300"
    };
    el.className = `px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-between gap-2 ${map[state] || map.idle}`;
    const savedStamp = lastSettingsSavedAt ? `<span class="text-[10px] font-mono opacity-80 shrink-0">Last saved: ${escapeHtml(lastSettingsSavedAt)}</span>` : "";
    el.innerHTML = `<span>${escapeHtml(message)}</span>${savedStamp}`;
}

function markSettingsDirty(isDirty = true) {
    settingsHasUnsavedChanges = !!isDirty;
    const badge = document.getElementById("settingsUnsavedBadge");
    if (badge) {
        badge.classList.toggle("hidden", !settingsHasUnsavedChanges);
    }
    if (settingsHasUnsavedChanges) {
        setSettingsFeedbackBanner("You have unsaved changes in Settings. Click Save Settings to persist.", "dirty");
    }
}

function selectSettingsSection(sectionKey) {
    activeSettingsSection = sectionKey || "all";
    const sections = ["profile", "preferences", "notifications", "security", "integrations", "reportcols", "signatories", "dropdowns"];
    sections.forEach(sec => {
        const panel = document.getElementById(`settingsSec_${sec}`);
        const tab = document.getElementById(`settingsSubTab_${sec}`);
        const show = activeSettingsSection === "all" || activeSettingsSection === sec;
        if (panel) panel.classList.toggle("hidden", !show);
        if (tab) {
            const active = activeSettingsSection === sec;
            tab.setAttribute("aria-selected", active ? "true" : "false");
            tab.className = active
                ? "px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-sky-600 text-white shadow transition cursor-pointer"
                : "px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition cursor-pointer";
        }
    });
    const allTab = document.getElementById("settingsSubTab_all");
    if (allTab) {
        const active = activeSettingsSection === "all";
        allTab.setAttribute("aria-selected", active ? "true" : "false");
        allTab.className = active
            ? "px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-sky-600 text-white shadow transition cursor-pointer"
            : "px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition cursor-pointer";
    }
}

function filterSettingsPanelsBySearch() {
    const q = (document.getElementById("settingsGlobalSearch")?.value || "").toLowerCase().trim();
    const cards = document.querySelectorAll("#viewSettings .settings-searchable-card");
    let visibleCount = 0;
    cards.forEach(card => {
        const keywords = (card.getAttribute("data-keywords") || card.textContent || "").toLowerCase();
        const match = !q || keywords.includes(q);
        card.classList.toggle("hidden", !match);
        if (match) visibleCount++;
    });
    const emptyNotice = document.getElementById("settingsSearchEmptyNotice");
    if (emptyNotice) {
        emptyNotice.classList.toggle("hidden", visibleCount > 0);
    }
}

function validateSettingsFormValues() {
    const errors = [];
    const pollSec = parseInt(document.getElementById("cfgPrefPollInterval")?.value || "4", 10);
    const idleMin = parseInt(document.getElementById("cfgSecIdleTimeout")?.value || "20", 10);
    const scriptUrl = (document.getElementById("cfgIntAppsScriptUrl")?.value || "").trim();
    const usersSheet = (document.getElementById("cfgIntUsersSheet")?.value || "").trim();
    const logsSheet = (document.getElementById("cfgIntLogsSheet")?.value || "").trim();

    if (isNaN(pollSec) || pollSec < 2 || pollSec > 120) {
        errors.push("Auto-sync interval must be between 2 and 120 seconds.");
    }
    if (isNaN(idleMin) || idleMin < 5 || idleMin > 240) {
        errors.push("Session idle timeout must be between 5 and 240 minutes.");
    }
    if (!scriptUrl || !/^https?:\/\//i.test(scriptUrl)) {
        errors.push("Google Apps Script Web App URL must start with http:// or https://.");
    }
    if (!usersSheet) {
        errors.push("Users worksheet name cannot be empty.");
    }
    if (!logsSheet) {
        errors.push("Logs worksheet name cannot be empty.");
    }

    const errBox = document.getElementById("settingsValidationErrors");
    if (errBox) {
        if (errors.length > 0) {
            errBox.classList.remove("hidden");
            errBox.innerHTML = errors.map(err => `<li>• ${escapeHtml(err)}</li>`).join("");
        } else {
            errBox.classList.add("hidden");
            errBox.innerHTML = "";
        }
    }
    return errors;
}

function populateEnhancedSettingsUI() {
    const defaults = getDefaultSettingsObject();
    const s = AppState.settings || {};
    const pref = { ...defaults.preferences, ...(s.preferences || {}) };
    const notif = { ...defaults.notifications, ...(s.notifications || {}) };
    const sec = { ...defaults.security, ...(s.security || {}) };
    const integ = { ...defaults.integrations, ...(s.integrations || {}) };
    const repCols = getReportColumnsConfig();

    settingsSnapshotBeforeEdit = JSON.stringify({
        enableResponderClipboard: s.enableResponderClipboard !== false,
        enableFollowupsTab: s.enableFollowupsTab !== false,
        pauseLogsLogging: !!s.pauseLogsLogging,
        preferences: pref,
        notifications: notif,
        security: sec,
        integrations: integ,
        reportColumns: repCols,
        profileName: currentUser.name || "",
        profileColor: currentUser.logColor || "Default"
    });

    // Profile section
    const profUser = document.getElementById("cfgProfUsername");
    const profRole = document.getElementById("cfgProfRole");
    const profAdminNo = document.getElementById("cfgProfAdminNo");
    const profName = document.getElementById("cfgProfDisplayName");
    const profColorEnable = document.getElementById("cfgProfEnableColor");
    const profColorPicker = document.getElementById("cfgProfLogColor");
    if (profUser) profUser.value = currentUser.username || "";
    if (profRole) profRole.value = currentUser.role || "Admin";
    if (profAdminNo) profAdminNo.value = currentUser.adminNo || deriveOperatorAdminNo(currentUser) || "";
    if (profName) profName.value = currentUser.name || currentUser.username || "";
    const hasCustomColor = !!(currentUser.logColor && currentUser.logColor !== "Default");
    if (profColorEnable) profColorEnable.checked = hasCustomColor;
    if (profColorPicker) {
        profColorPicker.disabled = !hasCustomColor;
        profColorPicker.value = hasCustomColor ? currentUser.logColor : "#9a4e2a";
    }

    // Preferences section
    const sysNameIn = document.getElementById("cfgPrefSystemName");
    const sysSubIn = document.getElementById("cfgPrefSystemSubtitle");
    if (sysNameIn) sysNameIn.value = pref.systemName || "LTO Central Public Assistance Office";
    if (sysSubIn) sysSubIn.value = pref.systemSubtitle || "Central Public Assistance Office (CPAO) • Complaint & Ticket Resolution Portal";
    renderSystemLogoPreview();
    const modeSel = document.getElementById("cfgPrefColorMode");
    const themeSel = document.getElementById("cfgPrefAccentTheme");
    const denseChk = document.getElementById("cfgPrefDenseMode");
    const pollSlider = document.getElementById("cfgPrefPollInterval");
    const pollLabel = document.getElementById("cfgPrefPollIntervalLabel");
    const scopeSel = document.getElementById("cfgPrefDefaultScope");
    if (modeSel) modeSel.value = pref.colorMode === "light" ? "light" : "dark";
    if (themeSel) themeSel.value = pref.accentTheme || "sky";
    if (denseChk) denseChk.checked = !!pref.denseTableMode;
    if (pollSlider) pollSlider.value = String(pref.autoRefreshSeconds || 4);
    if (pollLabel) pollLabel.textContent = `${pref.autoRefreshSeconds || 4}s`;
    if (scopeSel) scopeSel.value = pref.defaultViewScope || "my";

    // Notifications section
    const nToast = document.getElementById("cfgNotifToast");
    const n24h = document.getElementById("cfgNotif24h");
    const nSyncErr = document.getElementById("cfgNotifSyncErr");
    if (nToast) nToast.checked = notif.toastAlerts !== false;
    if (n24h) n24h.checked = notif.overdue24hBanner !== false;
    if (nSyncErr) nSyncErr.checked = notif.syncErrorAlerts !== false;

    // Security section
    const sIdle = document.getElementById("cfgSecIdleTimeout");
    const sIdleLabel = document.getElementById("cfgSecIdleTimeoutLabel");
    const sUnload = document.getElementById("cfgSecClearOnUnload");
    const sBulk = document.getElementById("cfgSecRequireBulkPass");
    if (sIdle) sIdle.value = String(sec.idleTimeoutMinutes || 20);
    if (sIdleLabel) sIdleLabel.textContent = `${sec.idleTimeoutMinutes || 20} mins`;
    if (sUnload) sUnload.checked = sec.clearSessionOnUnload !== false;
    if (sBulk) sBulk.checked = sec.requireReauthForBulkDelete !== false;

    // Integrations section
    const iUrl = document.getElementById("cfgIntAppsScriptUrl");
    const iUsers = document.getElementById("cfgIntUsersSheet");
    const iLogs = document.getElementById("cfgIntLogsSheet");
    const iMonthly = document.getElementById("cfgIntAutoMonthlyTabs");
    const iQueue = document.getElementById("cfgIntAutoQueue");
    const iYearly = document.getElementById("cfgIntYearlySpreadsheets");
    if (iUrl) iUrl.value = integ.appsScriptUrl || APPS_SCRIPT_URL;
    if (iUsers) iUsers.value = integ.usersWorksheetName || "Users";
    if (iLogs) iLogs.value = integ.logsWorksheetName || "PAT/SMT LOGS (WEBAPP)";
    if (iMonthly) iMonthly.checked = integ.autoMonthlyTabs !== false;
    if (iQueue) iQueue.checked = integ.autoQueueOfflineWrites !== false;
    if (iYearly && document.activeElement !== iYearly) {
        const ym = (integ.yearlySpreadsheets && typeof integ.yearlySpreadsheets === "object") ? integ.yearlySpreadsheets : {};
        iYearly.value = Object.keys(ym).sort().map(yr => `${yr} = ${ym[yr]}`).join("\n");
    }

    populateReportColumnsInputs();

    markSettingsDirty(false);
    validateSettingsFormValues();
    renderSettingsTables();
}

function onSettingsControlChange() {
    const pollSlider = document.getElementById("cfgPrefPollInterval");
    const pollLabel = document.getElementById("cfgPrefPollIntervalLabel");
    if (pollSlider && pollLabel) pollLabel.textContent = `${pollSlider.value}s`;

    const sIdle = document.getElementById("cfgSecIdleTimeout");
    const sIdleLabel = document.getElementById("cfgSecIdleTimeoutLabel");
    if (sIdle && sIdleLabel) sIdleLabel.textContent = `${sIdle.value} mins`;

    const profColorEnable = document.getElementById("cfgProfEnableColor");
    const profColorPicker = document.getElementById("cfgProfLogColor");
    if (profColorEnable && profColorPicker) {
        profColorPicker.disabled = !profColorEnable.checked;
    }

    AppState.settings.reportColumns = readReportColumnsFromInputs();

    validateSettingsFormValues();
    markSettingsDirty(true);
}

async function saveEnhancedSettingsForm() {
    const errors = validateSettingsFormValues();
    if (errors.length > 0) {
        setSettingsFeedbackBanner(`Please fix ${errors.length} validation issue(s) before saving.`, "error");
        showSystemAlert("Validation Error", errors.join("\n"), "⚠️");
        return;
    }

    setSettingsFeedbackBanner("Saving settings and syncing to cloud...", "saving");

    // Apply profile updates
    const newDisplayName = (document.getElementById("cfgProfDisplayName")?.value || currentUser.name || "").trim();
    const useColor = !!document.getElementById("cfgProfEnableColor")?.checked;
    const pickedColor = document.getElementById("cfgProfLogColor")?.value || "#9a4e2a";
    if (newDisplayName) currentUser.name = newDisplayName;
    currentUser.logColor = useColor ? pickedColor : "Default";
    if (currentUser.username) {
        localStorage.setItem("LTO_COLOR_" + currentUser.username, currentUser.logColor);
        const uIdx = AppState.users.findIndex(u => String(u.username || "").trim() === String(currentUser.username || "").trim());
        if (uIdx !== -1) {
            AppState.users[uIdx] = { ...AppState.users[uIdx], name: currentUser.name, logColor: currentUser.logColor };
            try { localStorage.removeItem("LTO_CPAO_USERS_2026"); } catch (e) {}
        }
    }
    sessionStorage.setItem("LTO_ACTIVE_USER", JSON.stringify(currentUser));
    const opNameEl = document.getElementById("activeOperatorName");
    if (opNameEl) opNameEl.textContent = currentUser.name || currentUser.username;

    const selectedColorMode = document.getElementById("cfgPrefColorMode")?.value === "light" ? "light" : "dark";
    AppState.settings.enableResponderClipboard = !!document.getElementById("cfgEnableResponderClipboard")?.checked;
    AppState.settings.enableFollowupsTab = document.getElementById("cfgEnableFollowupsTab") ? !!document.getElementById("cfgEnableFollowupsTab").checked : (AppState.settings.enableFollowupsTab !== false);
    AppState.settings.reportColumns = readReportColumnsFromInputs();
    AppState.settings.preferences = {
        systemName: (document.getElementById("cfgPrefSystemName")?.value || "PAT/SMT Logs System").trim() || "PAT/SMT Logs System",
        systemSubtitle: (document.getElementById("cfgPrefSystemSubtitle")?.value || "Central Public Assistance Office (CPAO) • Complaint & Ticket Resolution Portal").trim(),
        colorMode: selectedColorMode,
        accentTheme: document.getElementById("cfgPrefAccentTheme")?.value || "sky",
        denseTableMode: !!document.getElementById("cfgPrefDenseMode")?.checked,
        autoRefreshSeconds: parseInt(document.getElementById("cfgPrefPollInterval")?.value || "4", 10),
        defaultViewScope: document.getElementById("cfgPrefDefaultScope")?.value || "my",
        enable24hAlerts: true,
        strictTicketOwnership: true
    };
    AppState.settings.notifications = {
        toastAlerts: !!document.getElementById("cfgNotifToast")?.checked,
        overdue24hBanner: !!document.getElementById("cfgNotif24h")?.checked,
        syncErrorAlerts: !!document.getElementById("cfgNotifSyncErr")?.checked,
        soundChime: false
    };
    AppState.settings.security = {
        idleTimeoutMinutes: parseInt(document.getElementById("cfgSecIdleTimeout")?.value || "20", 10),
        clearSessionOnUnload: !!document.getElementById("cfgSecClearOnUnload")?.checked,
        requireReauthForBulkDelete: !!document.getElementById("cfgSecRequireBulkPass")?.checked
    };
    const prevScriptUrl = getActiveSettingsAppsScriptUrl();
    const prevLogsSheet = getActiveLogsWorksheetName();
    const monthlyEl = document.getElementById("cfgIntAutoMonthlyTabs");
    const parsedYearlySpreadsheets = {};
    const rawYearlyText = String(document.getElementById("cfgIntYearlySpreadsheets")?.value || "");
    let autoNextYear = new Date().getFullYear() + 1;
    rawYearlyText.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let yr = "";
        let val = "";
        const m = trimmed.match(/^(\d{4})\s*[:=|\s]+(.+)$/);
        if (m) {
            yr = m[1];
            val = m[2].trim();
        } else {
            const urlOnly = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
            if (urlOnly || /^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) {
                yr = String(autoNextYear++);
                val = trimmed;
            }
        }
        if (!yr || !val) return;
        const urlMatch = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        const cleanId = urlMatch ? urlMatch[1] : val;
        if (cleanId) parsedYearlySpreadsheets[yr] = cleanId;
    });
    AppState.settings.integrations = {
        appsScriptUrl: (document.getElementById("cfgIntAppsScriptUrl")?.value || APPS_SCRIPT_URL).trim(),
        usersWorksheetName: (document.getElementById("cfgIntUsersSheet")?.value || "Users").trim(),
        logsWorksheetName: (document.getElementById("cfgIntLogsSheet")?.value || "PAT/SMT LOGS (WEBAPP)").trim(),
        autoMonthlyTabs: monthlyEl ? !!monthlyEl.checked : (AppState.settings?.integrations?.autoMonthlyTabs !== false),
        autoQueueOfflineWrites: !!document.getElementById("cfgIntAutoQueue")?.checked,
        yearlySpreadsheets: parsedYearlySpreadsheets
    };
    const nextScriptUrl = getActiveSettingsAppsScriptUrl();
    const nextLogsSheet = getActiveLogsWorksheetName();

    applyThemeMode(selectedColorMode);
    applySystemBranding();

    const banner24h = document.getElementById("reminder24hBanner");
    if (banner24h && !AppState.settings.notifications.overdue24hBanner) {
        banner24h.classList.add("hidden");
    } else {
        render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView();
    }

    lastSettingsSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    await saveAllSettingsToCloud(false);
    if (prevScriptUrl && nextScriptUrl && prevScriptUrl !== nextScriptUrl) {
        try {
            const payload = buildCloudSafeSettingsPayload(AppState.settings);
            fetchWithTimeout(prevScriptUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({ action: "saveSettings", sheet: "Settings", settings: payload })
            }, 6000).catch(() => {});
        } catch (e) {}
        availableLogSheets = [];
        await Promise.all([
            fetchFromGoogleSheets(),
            refreshLogsSheetSelector().catch(() => {}),
            fetchUsersFromCloud({ skipRender: true }).catch(() => {})
        ]);
    } else if (prevLogsSheet !== nextLogsSheet) {
        await fetchFromGoogleSheets();
    }
    updateUIPrivileges();
    renderTable();
    if (document.getElementById("viewReports")?.style.display !== "none") {
        generateReport();
    }

    settingsSnapshotBeforeEdit = JSON.stringify({
        enableResponderClipboard: AppState.settings.enableResponderClipboard,
        enableFollowupsTab: AppState.settings.enableFollowupsTab !== false,
        pauseLogsLogging: !!AppState.settings.pauseLogsLogging,
        preferences: AppState.settings.preferences,
        notifications: AppState.settings.notifications,
        security: AppState.settings.security,
        integrations: AppState.settings.integrations,
        reportColumns: AppState.settings.reportColumns,
        profileName: currentUser.name || "",
        profileColor: currentUser.logColor || "Default"
    });
    markSettingsDirty(false);
    setSettingsFeedbackBanner("All settings saved and synchronized successfully.", "success");
}

function resetEnhancedSettingsToDefault() {
    showSystemConfirm(
        "Reset Settings to Default",
        "Reset preferences, notifications, security, report column headers, and integration settings back to default values?",
        async () => {
            const defs = getDefaultSettingsObject();
            AppState.settings.enableResponderClipboard = defs.enableResponderClipboard;
            AppState.settings.enableFollowupsTab = defs.enableFollowupsTab;
    AppState.settings.pauseLogsLogging = false;
            AppState.settings.preferences = { ...defs.preferences };
            AppState.settings.notifications = { ...defs.notifications };
            AppState.settings.security = { ...defs.security };
            AppState.settings.integrations = { ...defs.integrations };
            AppState.settings.reportColumns = { ...defs.reportColumns };
            applyThemeMode(defs.preferences.colorMode || "dark");
            populateEnhancedSettingsUI();
            await saveAllSettingsToCloud(false);
            updateUIPrivileges();
            if (document.getElementById("viewReports")?.style.display !== "none") {
                generateReport();
            }
            lastSettingsSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
            setSettingsFeedbackBanner("Settings reset to default values.", "success");
            showToast("Settings reset to defaults.");
        },
        "♻️"
    );
}

function cancelEnhancedSettingsChanges() {
    if (!settingsHasUnsavedChanges) {
        switchMainTab("logs");
        return;
    }
    showSystemConfirm(
        "Discard Unsaved Changes",
        "Discard your unsaved changes in Settings and return to PAT/SMT Logs Sheet?",
        () => {
            populateEnhancedSettingsUI();
            applyThemeMode(getCurrentColorMode());
    applySystemBranding();
            markSettingsDirty(false);
            switchMainTab("logs");
        },
        "⚠️"
    );
}

function updateSyncStatusBadge(state = "synced", customLabel = "") {
    const badge = document.getElementById("syncStatusBadge");
    if (!badge) return;
    if (typeof isManualCloudSyncing !== "undefined" && isManualCloudSyncing && !customLabel && state !== "error") {
        return;
    }
    const queueLen = loadPendingSyncQueue().length;
    const settingsQueued = typeof hasPendingSettingsSync === "function" ? hasPendingSettingsSync() : false;

    if (state === "syncing") {
        badge.className = "px-2.5 py-1.5 rounded-lg bg-slate-950 border border-sky-700/60 text-[11px] font-semibold text-sky-300";
        badge.textContent = customLabel || "🔄 Cloud: Syncing...";
        return;
    }

    if (queueLen > 0 || state === "queued" || settingsQueued) {
        badge.className = "px-2.5 py-1.5 rounded-lg bg-slate-950 border border-amber-600/60 text-[11px] font-semibold text-amber-300";
        const defaultQueueLabel = queueLen > 0 ? `⏳ Cloud: Queued (${queueLen})` : "⏳ Cloud: Settings Queued";
        badge.textContent = customLabel || defaultQueueLabel;
        return;
    }

    if (state === "error") {
        badge.className = "px-2.5 py-1.5 rounded-lg bg-slate-950 border border-rose-700/60 text-[11px] font-semibold text-rose-300";
        badge.textContent = customLabel || "⚠️ Cloud: Check Sync";
        return;
    }

    badge.className = "px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-semibold text-emerald-400";
    badge.textContent = customLabel || "✅ Cloud: Synchronized";
}

function deriveOperatorAdminNo(userObj) {
    if (!userObj) return "";
    const match = String(userObj.username || "").match(/\d+/) || String(userObj.name || "").match(/\d+/);
    if (match && match[0]) {
        return `ADMIN ${match[0]}`;
    }
    const cleanUsername = String(userObj.username || userObj.name || "").trim().toUpperCase();
    return cleanUsername ? `OPERATOR ${cleanUsername}` : "";
}

function resolveTicketSubjectTerm(ticket) {
    const rawType = String(ticket?.ticketType || "").toLowerCase().trim();
    if (rawType.includes("simple")) {
        return "request for information";
    }
    if (rawType.includes("complex")) {
        return "request for assistance";
    }
    if (rawType.includes("highly technical") || rawType.includes("technical")) {
        return "complaint";
    }
    return "complaint";
}

function setEndorsementEditState(editing) {
    isEndorseLetterEditing = !!editing;
    const area = document.getElementById("endorseLetterPrintArea");
    const btn = document.getElementById("btnToggleEditEndorseLetter");
    const badge = document.getElementById("endorseEditModeBadge");

    if (area) {
        area.contentEditable = isEndorseLetterEditing ? "true" : "false";
        if (isEndorseLetterEditing) {
            area.classList.add("ring-2", "ring-amber-400", "bg-amber-50/20");
            area.focus();
        } else {
            area.classList.remove("ring-2", "ring-amber-400", "bg-amber-50/20");
        }
    }

    if (btn) {
        if (isEndorseLetterEditing) {
            btn.textContent = "✅ Done Editing";
            btn.className = "px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow text-xs transition";
        } else {
            btn.textContent = "✏️ Edit Letter";
            btn.className = "px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded shadow text-xs transition";
        }
    }

    if (badge) {
        badge.classList.toggle("hidden", !isEndorseLetterEditing);
    }
}

function toggleEditEndorsementLetter() {
    setEndorsementEditState(!isEndorseLetterEditing);
    showToast(isEndorseLetterEditing ? "Editing enabled — click directly on text to edit." : "Letter edits applied.");
}

function setReportPreviewEditState(editing) {
    isReportPreviewEditing = !!editing;
    const docEl = document.getElementById("printableReportDocument");
    const btn = document.getElementById("btnToggleEditReportPreview");
    const badge = document.getElementById("reportEditModeBadge");

    if (docEl) {
        docEl.contentEditable = isReportPreviewEditing ? "true" : "false";
        if (isReportPreviewEditing) {
            docEl.classList.add("ring-2", "ring-amber-400");
            docEl.focus();
        } else {
            docEl.classList.remove("ring-2", "ring-amber-400");
        }
    }

    if (btn) {
        if (isReportPreviewEditing) {
            btn.textContent = "✅ Done Editing";
            btn.className = "px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow transition";
        } else {
            btn.textContent = "✏️ Edit Report";
            btn.className = "px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg shadow transition";
        }
    }

    if (badge) {
        badge.classList.toggle("hidden", !isReportPreviewEditing);
    }
}

function toggleEditReportPreview() {
    if (!document.getElementById("printableReportDocument")) {
        generateReport();
    }
    setReportPreviewEditState(!isReportPreviewEditing);
    showToast(isReportPreviewEditing ? "Report editing enabled — click directly on text to edit." : "Report edits applied.");
}

function getSelectedReportPaperSize() {
    const sel = document.getElementById("repPaperSize") || document.getElementById("previewPaperSize");
    const val = String(sel?.value || "letter").toLowerCase().trim();
    const allowed = ["letter", "long", "legal", "a4", "a3"];
    return allowed.includes(val) ? val : "letter";
}

function getCssPageSizeRule(paperKey) {
    switch (paperKey) {
        case "long":
            return "8.5in 13in portrait";
        case "legal":
            return "8.5in 14in portrait";
        case "a4":
            return "A4 portrait";
        case "a3":
            return "A3 portrait";
        case "letter":
        default:
            return "letter portrait";
    }
}

function applyPrintPaperSize(paperKey) {
    const normalized = String(paperKey || getSelectedReportPaperSize()).toLowerCase().trim();
    const repSel = document.getElementById("repPaperSize");
    const prevSel = document.getElementById("previewPaperSize");
    if (repSel && repSel.value !== normalized) repSel.value = normalized;
    if (prevSel && prevSel.value !== normalized) prevSel.value = normalized;

    let styleTag = document.getElementById("dynamicPrintPageSizeStyle");
    if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.id = "dynamicPrintPageSizeStyle";
        document.head.appendChild(styleTag);
    }

    const cssSize = getCssPageSizeRule(normalized);
    styleTag.textContent = `
        @media print {
            @page {
                size: ${cssSize};
                margin: 10mm;
            }
            @page landscapePage {
                size: ${cssSize.replace('portrait', 'landscape')};
                margin: 10mm;
            }
        }
    `;
    const docEl = document.getElementById("printableReportDocument");
    if (docEl && docEl.innerHTML.trim() && document.getElementById("viewReports")?.style.display !== "none") {
        generateReport();
    }
}

function getSmartReportRowLimits(paperKey) {
    switch (String(paperKey || "letter").toLowerCase()) {
        case "a3":
            return { groupRows: 40, masterRows: 14 };
        case "legal":
            return { groupRows: 38, masterRows: 14 };
        case "long":
            return { groupRows: 37, masterRows: 14 };
        case "a4":
            return { groupRows: 36, masterRows: 13 };
        case "letter":
        default:
            return { groupRows: 36, masterRows: 13 };
    }
}

function packPortalEndorseCardsForPaper(rootEl, maxPortraitH, paper) {
    if (!rootEl) return;
    rootEl.querySelectorAll(".report-portal-endorse-pack").forEach(pack => {
        const parent = pack.parentNode;
        while (pack.firstChild) parent.insertBefore(pack.firstChild, pack);
        parent.removeChild(pack);
    });

    const cards = Array.from(rootEl.querySelectorAll(".report-portal-endorse-card"));
    if (cards.length === 0) return;

    cards.forEach(c => {
        c.style.zoom = "";
        c.classList.remove("report-page-break");
    });

    const isLongPaper = (paper === "long" || paper === "legal" || paper === "a3");
    const heights = cards.map(c => Math.max(80, c.scrollHeight || c.offsetHeight || 220));
    const totalH = heights.reduce((a, b) => a + b, 0) + (cards.length - 1) * 12;

    let groups = [];
    const maxSinglePageFactor = isLongPaper ? 1.28 : 1.18;
    if (totalH <= maxPortraitH * maxSinglePageFactor) {
        groups = [cards];
    } else if (cards.length >= 4) {
        // Keep Portal Distribution + Regional Offices + Central Office together on the same page
        groups = [[cards[0]], cards.slice(1)];
    } else {
        groups = [cards];
    }

    const anchorParent = cards[0].parentNode;
    let insertBeforeNode = cards[0];
    groups.forEach(group => {
        const packDiv = document.createElement("div");
        packDiv.className = "report-a4-page report-portal-endorse-pack report-page-break space-y-3";
        packDiv.style.breakInside = "avoid";
        packDiv.style.pageBreakInside = "avoid";
        anchorParent.insertBefore(packDiv, insertBeforeNode);
        group.forEach(c => {
            c.classList.remove("report-page-break");
            packDiv.appendChild(c);
        });
        const packH = packDiv.scrollHeight || packDiv.offsetHeight;
        if (packH > maxPortraitH) {
            const scale = Math.max(0.66, Math.min(0.98, maxPortraitH / packH));
            packDiv.style.zoom = scale.toFixed(3);
        }
        insertBeforeNode = packDiv.nextSibling;
    });
}

function autoFitReportPagesForPrint(targetRoot = null) {
    const printArea = targetRoot || document.getElementById("endorseLetterPrintArea");
    if (!printArea) return [];
    const paper = getSelectedReportPaperSize();
    const pxPerIn = 96;
    const dims = {
        letter: { w: 8.5, h: 11 },
        long: { w: 8.5, h: 13 },
        legal: { w: 8.5, h: 14 },
        a4: { w: 8.27, h: 11.69 },
        a3: { w: 11.69, h: 16.54 }
    }[paper] || { w: 8.5, h: 11 };

    const maxPortraitH = (dims.h - 1.0) * pxPerIn;
    const maxLandscapeH = (dims.w - 0.95) * pxPerIn;
    const maxLandscapeW = (dims.h - 0.8) * pxPerIn * 0.85;
    const adjusted = [];

    packPortalEndorseCardsForPaper(printArea, maxPortraitH, paper);
    printArea.querySelectorAll(".report-portal-endorse-pack").forEach(el => adjusted.push(el));

    printArea.querySelectorAll(".report-landscape-page").forEach(el => {
        el.style.zoom = "";
        const tbl = el.querySelector(".report-summary-table");
        const contentW = Math.max(el.scrollWidth || 0, tbl ? tbl.scrollWidth : 0);
        const contentH = el.scrollHeight || 0;
        const scaleW = contentW > maxLandscapeW ? (maxLandscapeW / contentW) : 1;
        const scaleH = contentH > maxLandscapeH ? (maxLandscapeH / contentH) : 1;
        const scale = Math.min(scaleW, scaleH);
        if (scale < 0.995) {
            el.style.zoom = Math.max(0.55, Math.min(0.98, scale)).toFixed(3);
            adjusted.push(el);
        }
    });

    printArea.querySelectorAll(".report-first-page, .report-group-page, .report-group-table-card, .report-chart-card.report-page-break").forEach(el => {
        el.style.zoom = "";
        const h = el.scrollHeight;
        if (h > maxPortraitH) {
            const minScale = el.classList.contains('report-first-page') ? 0.58 : 0.68;
            const scale = Math.max(minScale, Math.min(0.98, maxPortraitH / h));
            el.style.zoom = scale.toFixed(3);
            adjusted.push(el);
        }
    });

    return adjusted;
}

function printReportDocument() {
    if (!canUserGenerateReports()) return;
    const docEl = document.getElementById("printableReportDocument");
    if (!docEl || !docEl.innerHTML.trim()) {
        generateReport();
    }
    if (isReportPreviewEditing) setReportPreviewEditState(false);

    applyPrintPaperSize(getSelectedReportPaperSize());

    const sourceRoot = document.getElementById("printableReportDocument");
    const target = document.getElementById("endorseLetterPrintArea");
    const previewModal = document.getElementById("endorsePreviewModal");
    if (target && sourceRoot) {
        const clonedRoot = sourceRoot.cloneNode(true);
        target.className = "w-full max-w-[1280px] space-y-6";
        target.innerHTML = clonedRoot.innerHTML;
    }
    setEndorsementEditState(false);
    if (previewModal) {
        previewModal.dataset.previewSource = "report";
        previewModal.style.display = "flex";
    }
}

function printMasterListLandscape() {
    if (!canUserGenerateReports()) return;
    const docEl = document.getElementById("printableReportDocument");
    if (!docEl || !docEl.innerHTML.trim()) {
        generateReport();
    }
    if (isReportPreviewEditing) setReportPreviewEditState(false);
    const landscapeNodes = Array.from(document.querySelectorAll("#printableReportDocument .report-landscape-page"));
    if (!landscapeNodes.length) {
        showToast("No Master List pages available to print.");
        return;
    }
    const masterOnlyHtml = landscapeNodes.map((node, idx) => {
        const clone = node.cloneNode(true);
        if (idx === 0) clone.classList.remove("report-page-break");
        return clone.outerHTML;
    }).join("");

    const target = document.getElementById("endorseLetterPrintArea");
    const previewModal = document.getElementById("endorsePreviewModal");
    if (target) {
        target.className = "w-full max-w-[1240px]";
        target.innerHTML = masterOnlyHtml;
    }
    setEndorsementEditState(false);
    if (previewModal) {
        previewModal.dataset.previewSource = "master-landscape";
        previewModal.style.display = "flex";
    }
}

function ensureDirectoryOfficialsInitialized() {
    if (!Array.isArray(AppState.directory)) AppState.directory = [];
    AppState.directory.forEach((entry) => {
        if (!Array.isArray(entry.officials)) entry.officials = [];
        const hasMainChief = entry.chief && entry.officials.some(
            off => String(off.name || "").trim().toLowerCase() === String(entry.chief || "").trim().toLowerCase()
        );
        if (entry.chief && !hasMainChief) {
            entry.officials.unshift({
                roleRank: "Regional Director",
                name: entry.chief,
                position: entry.position || "Regional Director",
                division: entry.office || "Regional Office",
                email: entry.email || "",
                number: entry.number || ""
            });
        }
    });
}

function populateOfficialRoleRankDropdown(selectedRank = "Chief") {
    const sel = document.getElementById("offRoleRank");
    if (!sel) return;

    const existingValues = Array.from(sel.options).map(o => o.value);
    const mergedRanks = Array.from(new Set([...OFFICIAL_ROLE_RANKS, ...existingValues, selectedRank].filter(Boolean)));

    sel.innerHTML = mergedRanks.map(r =>
        `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`
    ).join("");

    sel.value = mergedRanks.includes(selectedRank) ? selectedRank : "Chief";
}

function getRegionOfficialsList(regionIndex) {
    ensureDirectoryOfficialsInitialized();
    const entry = AppState.directory[regionIndex];
    if (!entry) return [];
    return Array.isArray(entry.officials) ? entry.officials : [];
}

function getEndorsementFormConfig() {
    if (!AppState.settings.endorsementForm || typeof AppState.settings.endorsementForm !== "object") {
        AppState.settings.endorsementForm = { ...STANDARD_ENDORSEMENT_TEMPLATE_FIELDS };
    } else {
        const merged = {
            ...STANDARD_ENDORSEMENT_TEMPLATE_FIELDS,
            ...AppState.settings.endorsementForm
        };
        if (merged.copyFurnished && merged.copyFurnished.includes("RUMPAD")) {
            merged.copyFurnished = merged.copyFurnished.replace(/RUMPAD/g, "RDMPAO");
        }
        AppState.settings.endorsementForm = merged;
    }
    return AppState.settings.endorsementForm;
}

function isTrafficViolationConcern(ticket) {
    if (!ticket) return false;
    const cat = String(ticket.category || "").toLowerCase().trim();
    const grp = String(getGroupForCategory(ticket.category) || "").toLowerCase().trim();
    const details = String(ticket.ticketDetails || "").toLowerCase().trim();

    if (
        cat.includes("traffic violation") ||
        cat.includes("traffic violations") ||
        cat.includes("show cause") ||
        cat.includes("apprehension") ||
        cat.includes("reckless")
    ) {
        return true;
    }

    if (grp.includes("law enforcement") || grp.includes("intelligence and investigation")) {
        return true;
    }

    if (details.includes("traffic violation") || details.includes("show cause")) {
        return true;
    }

    return false;
}

function formatDayMonthYear(dateInput) {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let d = null;
    if (!dateInput) {
        d = new Date();
    } else if (dateInput instanceof Date) {
        d = dateInput;
    } else {
        const iso = mmddyyyyToISO(String(dateInput).trim());
        d = new Date(iso + "T12:00:00");
    }
    if (!d || isNaN(d.getTime())) d = new Date();
    return `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDueDateWithWeekday(dateStr) {
    const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let d = new Date(String(dateStr || ""));
    if (!d || isNaN(d.getTime())) {
        const iso = mmddyyyyToISO(String(dateStr || "").trim());
        d = new Date(iso + "T12:00:00");
    }
    if (!d || isNaN(d.getTime())) return String(dateStr || "");
    return `${weekdays[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function replaceEndorsementTokens(text, dataMap) {
    let out = String(text || "");
    Object.keys(dataMap).forEach((key) => {
        const regex = new RegExp(`\{${key}\}`, "g");
        out = out.replace(regex, dataMap[key]);
    });
    return out;
}

function buildStandardLetterHeaderHtml(formOverride = null) {
    const f = { ...getEndorsementFormConfig(), ...(formOverride || {}) };
    const logo1 = String(f.logo1Url || "").trim();
    const logo2 = String(f.logo2Url || "").trim();
    const logo3 = String(f.logo3Url || "").trim();
    const logos = [logo1, logo2, logo3].filter(Boolean);

    const logoAlignment = f.logoAlignment || "left";
    const textAlign = f.headerTextAlign || "left";
    const spacing = f.headerSpacing || "standard";
    const textAlignClass = textAlign === "center" ? "text-center" : (textAlign === "right" ? "text-right" : "text-left");
    const padClass = spacing === "compact" ? "pb-1" : (spacing === "spacious" ? "pb-4" : "pb-2");

    const logoOffsetX = Number(f.logoOffsetX || 0);
    const logoOffsetY = Number(f.logoOffsetY || 0);
    const logoSizePx = Math.max(24, Math.min(120, Number(f.logoSizePx || 48)));
    const logoTransformStyle = `transform: translate(${logoOffsetX}px, ${logoOffsetY}px); position: relative; z-index: 2;`;
    const logoImgStyle = `height: ${logoSizePx}px; width: auto;`;

    const textFlexClass = (logoAlignment === "sides") ? "flex-1" : "shrink-0";
    const textBlockHtml = `
        <div class="${textAlignClass} leading-tight ${textFlexClass}">
            <p class="text-[12px] font-normal text-black whitespace-nowrap">${escapeHtml(f.headerRepublic || "Republic of the Philippines")}</p>
            <p class="text-[12px] font-normal text-black whitespace-nowrap">${escapeHtml(f.headerDepartment || "Department of Transportation")}</p>
            <p class="text-[13px] font-bold text-black tracking-tight uppercase whitespace-nowrap">${escapeHtml(f.headerAgency || "LAND TRANSPORTATION OFFICE")}</p>
            ${f.headerOffice ? `<p class="text-[11px] font-semibold text-black whitespace-nowrap">${escapeHtml(f.headerOffice)}</p>` : ""}
        </div>
    `;

    const buildLogoGroupHtml = (urls) => {
        if (urls.length > 0) {
            return `<div class="endorse-header-logo-draggable flex items-center gap-2 shrink-0" style="${logoTransformStyle}">${urls.map(u => `<img src="${u}" style="${logoImgStyle}" class="object-contain" />`).join("")}</div>`;
        }
        return `<div class="endorse-header-logo-draggable flex items-center gap-2 shrink-0" style="${logoTransformStyle}">
               <div style="width:${logoSizePx}px;height:${logoSizePx}px;" class="rounded-full border-2 border-blue-900 bg-blue-50 flex items-center justify-center text-[9px] font-extrabold text-blue-900">LTO</div>
               <div style="width:${logoSizePx}px;height:${logoSizePx}px;" class="rounded-full border-2 border-amber-500 bg-amber-50 flex items-center justify-center text-[8px] font-extrabold text-amber-800 text-center leading-tight">NEW<br>PHILIPPINES</div>
           </div>`;
    };

    if (logoAlignment === "sides" && logos.length > 0) {
        const leftHtml = logo1 ? buildLogoGroupHtml([logo1]) : `<div class="w-12 shrink-0"></div>`;
        const rightLogos = [logo2, logo3].filter(Boolean);
        const rightHtml = rightLogos.length > 0 ? buildLogoGroupHtml(rightLogos) : `<div class="w-12 shrink-0"></div>`;
        return `<div class="flex items-center justify-between gap-4 ${padClass}">${leftHtml}${textBlockHtml}${rightHtml}</div>`;
    }
    const outerJustify = textAlign === "center" ? "justify-center" : (textAlign === "right" ? "justify-end" : "justify-start");
    if (logoAlignment === "right") {
        return `<div class="flex items-center ${outerJustify} gap-3 ${padClass}">${textBlockHtml}${buildLogoGroupHtml(logos)}</div>`;
    }
    return `<div class="flex items-center ${outerJustify} gap-3 ${padClass}">${buildLogoGroupHtml(logos)}${textBlockHtml}</div>`;
}

function renderStandardEndorsementLetterHtml(dataMap, formOverride = null) {
    const formCfg = { ...getEndorsementFormConfig(), ...(formOverride || {}) };
    const headerHtml = buildStandardLetterHeaderHtml();

    const furnishedLines = String(formCfg.copyFurnished || "")
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean);

    const furnishedHtml = furnishedLines.map((line) => {
        const parts = line.split("|").map(p => replaceEndorsementTokens(p.trim(), dataMap));
        const title = (parts[0] || "").replace(/RUMPAD/gi, "RDMPAO");
        const sub = parts[1] || "";
        const email = parts[2] || "";
        if (!title && !sub && !email) return "";
        return `
            <li class="mb-1.5">
                ${title ? `<div class="font-bold text-black uppercase text-[9.5px] leading-tight">${title}</div>` : ""}
                ${sub ? `<div class="text-[9.5px] text-black leading-tight">${sub}</div>` : ""}
                ${email ? `<div class="text-[9.5px] text-blue-700 underline leading-tight">${email}</div>` : ""}
            </li>
        `;
    }).join("");

    const furnishedReqParagraphs = String(formCfg.furnishedReq || "")
        .split(/\n\s*\n/)
        .filter(p => p.trim() !== "")
        .map(p => `<p class="text-justify leading-relaxed">${replaceEndorsementTokens(p.trim(), dataMap)}</p>`)
        .join("");

    const sigBlock = dataMap.signatureBlock || `
        <div style="font-size:12pt;color:#000;padding-left:28px;margin-bottom:2px;">[SIGNED]</div>
        <p style="font-weight:700;text-transform:uppercase;font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigName || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigName)}</p>
        <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${replaceEndorsementTokens(formCfg.sigTitle || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigTitle, dataMap)}</p>
        <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${replaceEndorsementTokens(formCfg.sigOffice || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigOffice, dataMap)}</p>
    `;

    const showCauseHtml = (dataMap.includeShowCause !== false && String(formCfg.showCause || "").trim() !== "")
        ? `<p style="text-align:justify;line-height:1.35;font-size:12pt;color:#000;margin:0 0 12px 0;">${replaceEndorsementTokens(formCfg.showCause, dataMap)}</p>`
        : "";

    const officeSubLine = (dataMap.officeName && dataMap.officeName.toLowerCase() !== String(dataMap.agencyName || "").toLowerCase())
        ? `<p style="margin:0;line-height:1.25;">${dataMap.officeName}</p>`
        : "";

    return `
        <div class="page-break-inside-avoid" style="font-family:Arial,Helvetica,sans-serif;font-size:12pt;color:#000;line-height:1.35;">
            ${headerHtml}
            <p style="font-size:12pt;color:#000;margin:14px 0 14px 0;">${replaceEndorsementTokens(formCfg.letterDate, dataMap)}</p>
            <div style="font-size:12pt;color:#000;line-height:1.25;margin-bottom:14px;">
                <p style="font-weight:700;text-transform:uppercase;margin:0;">${dataMap.chiefName}</p>
                <p style="margin:0;">${dataMap.chiefPosition}</p>
                ${officeSubLine}
                <p style="margin:0;">${dataMap.agencyName}</p>
                <p style="margin:0;">${dataMap.officeAddress}</p>
            </div>
            <p style="font-size:12pt;color:#000;margin:0 0 14px 0;">${replaceEndorsementTokens(formCfg.salutation, dataMap)}</p>
            <p style="text-align:justify;line-height:1.35;font-size:12pt;color:#000;margin:0 0 12px 0;">${replaceEndorsementTokens(formCfg.opening, dataMap)}</p>
            ${showCauseHtml}
            <p style="text-align:justify;line-height:1.35;font-size:12pt;color:#000;margin:0 0 12px 0;">${replaceEndorsementTokens(formCfg.deadline, dataMap)}</p>
            <div style="font-size:12pt;color:#000;">${furnishedReqParagraphs.replace(/<p /g, '<p style="text-align:justify;line-height:1.35;font-size:12pt;color:#000;margin:0 0 12px 0;" ')}</div>
            <div style="padding-top:6px;font-size:12pt;color:#000;">
                <p style="margin:0 0 18px 0;">${replaceEndorsementTokens(formCfg.closing, dataMap)}</p>
                <div style="padding-top:10px;">${sigBlock}</div>
            </div>
            <div style="padding-top:16px;">
                <p style="font-size:9pt;color:#000;margin:0 0 4px 0;">Copy furnished:</p>
                <ul class="list-disc pl-6 space-y-1" style="font-size:9pt;color:#000;">${furnishedHtml}</ul>
            </div>
        </div>
        ${dataMap.attachmentHtml || ""}
    `;
}

function renderEndorseLogoPreviews() {
    const f = getEndorsementFormConfig();
    [1, 2, 3].forEach(slot => {
        const box = document.getElementById(`tplLogo${slot}Preview`);
        if (!box) return;
        const url = String(f[`logo${slot}Url`] || "").trim();
        box.innerHTML = url
            ? `<img src="${url}" class="h-7 w-auto bg-white rounded p-0.5 border border-slate-700" /><button type="button" onclick="removeEndorseLogo(${slot})" class="text-[10px] text-rose-400 hover:text-rose-300 underline cursor-pointer">Remove</button>`
            : `<span class="text-[10px] text-slate-500">No Logo</span>`;
    });
}

function handleEndorseLogoUpload(event, slot) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxH = 140;
            const scale = img.height > maxH ? (maxH / img.height) : 1;
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png', 0.9);
            const f = getEndorsementFormConfig();
            f[`logo${slot}Url`] = dataUrl;
            AppState.settings.endorsementForm = f;
            persistLocalSettingsCache();
            renderEndorseLogoPreviews();
            renderEndorseHeaderLivePreview();
            updateTemplateLivePreview();
            saveAllSettingsToCloud(true);
            showToast(`Endorsement Logo ${slot} uploaded and saved to cloud.`);
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

function removeEndorseLogo(slot) {
    const f = getEndorsementFormConfig();
    f[`logo${slot}Url`] = "";
    AppState.settings.endorsementForm = f;
    const inp = document.getElementById(`tplLogo${slot}File`);
    if (inp) inp.value = "";
    persistLocalSettingsCache();
    renderEndorseLogoPreviews();
    renderEndorseHeaderLivePreview();
    updateTemplateLivePreview();
    saveAllSettingsToCloud(true);
    showToast(`Endorsement Logo ${slot} removed.`);
}

function onEndorseLogoSliderChange() {
    const offX = parseInt(document.getElementById("tplLogoOffsetX")?.value || "0", 10) || 0;
    const offY = parseInt(document.getElementById("tplLogoOffsetY")?.value || "0", 10) || 0;
    const sizePx = parseInt(document.getElementById("tplLogoSizePx")?.value || "48", 10) || 48;
    if (document.getElementById("tplLogoOffsetXVal")) document.getElementById("tplLogoOffsetXVal").textContent = `${offX}px`;
    if (document.getElementById("tplLogoOffsetYVal")) document.getElementById("tplLogoOffsetYVal").textContent = `${offY}px`;
    if (document.getElementById("tplLogoSizePxVal")) document.getElementById("tplLogoSizePxVal").textContent = `${sizePx}px`;
    syncFormTemplateFields();
    renderEndorseHeaderLivePreview();
}

function resetEndorseLogoPosition() {
    if (document.getElementById("tplLogoOffsetX")) document.getElementById("tplLogoOffsetX").value = "0";
    if (document.getElementById("tplLogoOffsetY")) document.getElementById("tplLogoOffsetY").value = "0";
    if (document.getElementById("tplLogoSizePx")) document.getElementById("tplLogoSizePx").value = "48";
    onEndorseLogoSliderChange();
}

function openEndorseHeaderConfigModal() {
    populateEndorsementFormInputs();
    renderEndorseHeaderLivePreview();
    const modal = document.getElementById("endorseHeaderConfigModal");
    if (modal) modal.style.display = "flex";
}

function closeEndorseHeaderConfigModal() {
    const modal = document.getElementById("endorseHeaderConfigModal");
    if (modal) modal.style.display = "none";
}

function saveEndorseHeaderConfigModal() {
    syncFormTemplateFields();
    persistLocalSettingsCache();
    saveAllSettingsToCloud(true);
    closeEndorseHeaderConfigModal();
    showToast("Endorsement letter header & logos saved.");
}

function renderEndorseHeaderLivePreview() {
    const box = document.getElementById("endorseHeaderLivePreviewBox");
    if (!box) return;
    const f = getEndorsementFormConfig();
    const draftOverride = {
        headerRepublic: document.getElementById("tplHdrRepublic")?.value ?? f.headerRepublic ?? "Republic of the Philippines",
        headerDepartment: document.getElementById("tplHdrDept")?.value ?? f.headerDepartment ?? "Department of Transportation",
        headerAgency: document.getElementById("tplHdrAgency")?.value ?? f.headerAgency ?? "LAND TRANSPORTATION OFFICE",
        headerOffice: document.getElementById("tplHdrOffice")?.value ?? f.headerOffice ?? "",
        logoAlignment: document.getElementById("tplLogoAlignment")?.value ?? f.logoAlignment ?? "left",
        headerTextAlign: document.getElementById("tplHeaderTextAlign")?.value ?? f.headerTextAlign ?? "left",
        headerSpacing: document.getElementById("tplHeaderSpacing")?.value ?? f.headerSpacing ?? "standard",
        logoOffsetX: parseInt(document.getElementById("tplLogoOffsetX")?.value || "0", 10) || 0,
        logoOffsetY: parseInt(document.getElementById("tplLogoOffsetY")?.value || "0", 10) || 0,
        logoSizePx: parseInt(document.getElementById("tplLogoSizePx")?.value || "48", 10) || 48
    };
    const boxWidth = Math.max(320, box.clientWidth - 24);
    const letterContentWidth = 640;
    const previewZoom = Math.min(1, +(boxWidth / letterContentWidth).toFixed(3));
    box.innerHTML = `<div style="width:${letterContentWidth}px;zoom:${previewZoom};margin:0 auto;">${buildStandardLetterHeaderHtml(draftOverride)}</div>`;
    box.querySelectorAll(".endorse-header-logo-draggable").forEach(el => {
        el.style.cursor = "grab";
        el.title = "Drag to slide logo position";
        el.addEventListener("mousedown", (ev) => {
            ev.preventDefault();
            const startX = ev.clientX;
            const startY = ev.clientY;
            const baseX = parseInt(document.getElementById("tplLogoOffsetX")?.value || "0", 10) || 0;
            const baseY = parseInt(document.getElementById("tplLogoOffsetY")?.value || "0", 10) || 0;
            el.style.cursor = "grabbing";
            const onMove = (moveEv) => {
                const nx = Math.max(-150, Math.min(240, Math.round(baseX + (moveEv.clientX - startX))));
                const ny = Math.max(-40, Math.min(40, Math.round(baseY + (moveEv.clientY - startY))));
                if (document.getElementById("tplLogoOffsetX")) document.getElementById("tplLogoOffsetX").value = String(nx);
                if (document.getElementById("tplLogoOffsetY")) document.getElementById("tplLogoOffsetY").value = String(ny);
                if (document.getElementById("tplLogoOffsetXVal")) document.getElementById("tplLogoOffsetXVal").textContent = `${nx}px`;
                if (document.getElementById("tplLogoOffsetYVal")) document.getElementById("tplLogoOffsetYVal").textContent = `${ny}px`;
                box.querySelectorAll(".endorse-header-logo-draggable").forEach(node => {
                    node.style.transform = `translate(${nx}px, ${ny}px)`;
                });
            };
            const onUp = () => {
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
                el.style.cursor = "grab";
                syncFormTemplateFields();
            };
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
        });
    });
}

function populateEndorsementFormInputs() {
    const f = getEndorsementFormConfig();
    const map = {
        tplHdrRepublic: f.headerRepublic || "Republic of the Philippines",
        tplHdrDept: f.headerDepartment || "Department of Transportation",
        tplHdrAgency: f.headerAgency || "LAND TRANSPORTATION OFFICE",
        tplHdrOffice: f.headerOffice || "",
        tplLogoAlignment: f.logoAlignment || "left",
        tplHeaderTextAlign: f.headerTextAlign || "left",
        tplHeaderSpacing: f.headerSpacing || "standard",
        tplFormDate: f.letterDate,
        tplFormSalutation: f.salutation,
        tplFormOpening: f.opening,
        tplFormShowCause: f.showCause,
        tplFormDeadline: f.deadline,
        tplFormFurnishedReq: f.furnishedReq,
        tplFormClosing: f.closing,
        tplFormSigTitle: f.sigTitle,
        tplFormSigOffice: f.sigOffice,
        tplFormCopyFurnished: f.copyFurnished
    };
    Object.keys(map).forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = map[id] || "";
    });
    const offX = Number(f.logoOffsetX || 0);
    const offY = Number(f.logoOffsetY || 0);
    const sizePx = Number(f.logoSizePx || 48);
    if (document.getElementById("tplLogoOffsetX")) document.getElementById("tplLogoOffsetX").value = String(offX);
    if (document.getElementById("tplLogoOffsetY")) document.getElementById("tplLogoOffsetY").value = String(offY);
    if (document.getElementById("tplLogoSizePx")) document.getElementById("tplLogoSizePx").value = String(sizePx);
    if (document.getElementById("tplLogoOffsetXVal")) document.getElementById("tplLogoOffsetXVal").textContent = `${offX}px`;
    if (document.getElementById("tplLogoOffsetYVal")) document.getElementById("tplLogoOffsetYVal").textContent = `${offY}px`;
    if (document.getElementById("tplLogoSizePxVal")) document.getElementById("tplLogoSizePxVal").textContent = `${sizePx}px`;
    renderEndorseLogoPreviews();
}

function syncFormTemplateFields() {
    const prev = getEndorsementFormConfig();
    AppState.settings.endorsementForm = {
        ...prev,
        headerRepublic: document.getElementById("tplHdrRepublic")?.value ?? prev.headerRepublic,
        headerDepartment: document.getElementById("tplHdrDept")?.value ?? prev.headerDepartment,
        headerAgency: document.getElementById("tplHdrAgency")?.value ?? prev.headerAgency,
        headerOffice: document.getElementById("tplHdrOffice")?.value ?? prev.headerOffice,
        logoAlignment: document.getElementById("tplLogoAlignment")?.value ?? prev.logoAlignment,
        headerTextAlign: document.getElementById("tplHeaderTextAlign")?.value ?? prev.headerTextAlign,
        headerSpacing: document.getElementById("tplHeaderSpacing")?.value ?? prev.headerSpacing,
        logoOffsetX: parseInt(document.getElementById("tplLogoOffsetX")?.value || "0", 10) || 0,
        logoOffsetY: parseInt(document.getElementById("tplLogoOffsetY")?.value || "0", 10) || 0,
        logoSizePx: parseInt(document.getElementById("tplLogoSizePx")?.value || "48", 10) || 48,
        letterDate: document.getElementById("tplFormDate")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.letterDate,
        salutation: document.getElementById("tplFormSalutation")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.salutation,
        opening: document.getElementById("tplFormOpening")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.opening,
        showCause: document.getElementById("tplFormShowCause")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.showCause,
        deadline: document.getElementById("tplFormDeadline")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.deadline,
        furnishedReq: document.getElementById("tplFormFurnishedReq")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.furnishedReq,
        closing: document.getElementById("tplFormClosing")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.closing,
        sigName: STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigName,
        sigTitle: document.getElementById("tplFormSigTitle")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigTitle,
        sigOffice: document.getElementById("tplFormSigOffice")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigOffice,
        copyFurnished: document.getElementById("tplFormCopyFurnished")?.value ?? STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.copyFurnished
    };
    persistLocalSettingsCache();
    updateTemplateLivePreview();
}

function insertTemplateToken(token) {
    const hasDocx = !!(AppState.settings.endorsementDocxTemplateHtml && AppState.settings.endorsementDocxTemplateHtml.trim());
    const docxEditor = document.getElementById("tplDocxEditor");
    if (hasDocx && docxEditor) {
        docxEditor.focus();
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && docxEditor.contains(sel.anchorNode)) {
            const range = sel.getRangeAt(0);
            range.deleteContents();
            const textNode = document.createTextNode(token);
            range.insertNode(textNode);
            range.setStartAfter(textNode);
            range.setEndAfter(textNode);
            sel.removeAllRanges();
            sel.addRange(range);
        } else {
            docxEditor.innerHTML += token;
        }
        syncDocxTemplateEditor();
        return;
    }
    const target = activeTemplateInputField || document.getElementById("tplFormOpening");
    if (!target) return;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    target.value = target.value.slice(0, start) + token + target.value.slice(end);
    target.focus();
    const nextPos = start + token.length;
    target.setSelectionRange(nextPos, nextPos);
    syncFormTemplateFields();
}

function loadOffDatesStorage() {
    let loaded = [];
    try {
        const raw = localStorage.getItem(OFF_DATES_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) loaded = parsed;
        }
    } catch (e) {}
    AppState.toggledOffDates = Array.from(new Set(loaded.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort();
}

async function saveOffDatesStorage(syncCloud = true) {
    AppState.toggledOffDates = Array.from(new Set(AppState.toggledOffDates || [])).sort();
    try {
        localStorage.setItem(OFF_DATES_STORAGE_KEY, JSON.stringify(AppState.toggledOffDates));
    } catch (e) {}
    renderSavedOffDatesSummary();
    if (syncCloud) {
        try {
            await fetchWithRetry(getActiveSettingsAppsScriptUrl(), {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({ action: "saveOffDates", offDates: AppState.toggledOffDates })
            }, 2);
        } catch (e) {}
    }
}

async function fetchOffDatesFromCloud(options = {}) {
    try {
        const resp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl() + "?action=getOffDates&t=" + Date.now(), { method: 'GET' }, 12000);
        if (!resp.ok) return false;
        const result = await resp.json();
        if (Array.isArray(result)) {
            const merged = Array.from(new Set([...AppState.toggledOffDates, ...result.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))])).sort();
            AppState.toggledOffDates = merged;
            localStorage.setItem(OFF_DATES_STORAGE_KEY, JSON.stringify(AppState.toggledOffDates));
            if (!options.skipRender) {
                renderCalcCalendar();
                renderSavedOffDatesSummary();
            }
            return true;
        }
    } catch (e) {}
    return false;
}

function setCalcDateValue(isoStr) {
    const cleanIso = /^\d{4}-\d{2}-\d{2}$/.test(isoStr) ? isoStr : getTodayISO();
    const hiddenEl = document.getElementById('calcStartDate');
    const displayEl = document.getElementById('calcStartDateDisplay');
    if (hiddenEl) hiddenEl.value = cleanIso;
    if (displayEl) displayEl.value = isoToMMDDYYYY(cleanIso);
}

function toggleCalcSystemDatePicker() {
    const popup = document.getElementById('calcSystemDatePickerPopup');
    if (!popup) return;
    if (!popup.classList.contains('hidden')) {
        popup.classList.add('hidden');
        return;
    }
    const currentIso = document.getElementById('calcStartDate')?.value || getTodayISO();
    const parts = currentIso.split('-');
    if (parts.length === 3) {
        pickerViewYear = parseInt(parts[0], 10);
        pickerViewMonth = parseInt(parts[1], 10) - 1;
    }
    renderSystemDatePickerGrid();
    popup.classList.remove('hidden');
}

function closeCalcSystemDatePicker() {
    const popup = document.getElementById('calcSystemDatePickerPopup');
    if (popup) popup.classList.add('hidden');
}

function changePickerMonth(dir) {
    pickerViewMonth += dir;
    if (pickerViewMonth > 11) { pickerViewMonth = 0; pickerViewYear++; }
    if (pickerViewMonth < 0) { pickerViewMonth = 11; pickerViewYear--; }
    renderSystemDatePickerGrid();
}

function selectCalcPickerToday() {
    const todayIso = getTodayISO();
    setCalcDateValue(todayIso);
    closeCalcSystemDatePicker();
    runWorkdayCalculator();
}

function pickSystemDate(isoStr) {
    setCalcDateValue(isoStr);
    closeCalcSystemDatePicker();
    runWorkdayCalculator();
}

function renderSystemDatePickerGrid() {
    const grid = document.getElementById('pickerCalendarDays');
    const label = document.getElementById('pickerMonthYearLabel');
    if (!grid || !label) return;

    const monthsNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    label.textContent = `${monthsNames[pickerViewMonth]} ${pickerViewYear}`;

    const selectedIso = document.getElementById('calcStartDate')?.value || '';
    const todayIso = getTodayISO();

    let html = ["S", "M", "T", "W", "T", "F", "S"].map(d =>
        `<div class="text-[10px] font-extrabold text-slate-500 py-1">${d}</div>`
    ).join('');

    const firstDay = new Date(pickerViewYear, pickerViewMonth, 1).getDay();
    const totalDays = new Date(pickerViewYear, pickerViewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= totalDays; day++) {
        const iso = `${pickerViewYear}-${String(pickerViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isSelected = iso === selectedIso;
        const isToday = iso === todayIso;

        let btnClass = "bg-slate-950 text-slate-200 border border-slate-800 hover:border-sky-500";
        if (isSelected) {
            btnClass = "bg-blue-600 text-white border border-blue-400 shadow";
        } else if (isToday) {
            btnClass += " ring-1 ring-amber-400";
        }

        html += `<button type="button" onclick="pickSystemDate('${iso}')" class="p-1.5 rounded-lg text-[11px] font-mono font-bold transition ${btnClass}">${day}</button>`;
    }

    grid.innerHTML = html;
}

document.addEventListener('click', (e) => {
    const popup = document.getElementById('calcSystemDatePickerPopup');
    const displayEl = document.getElementById('calcStartDateDisplay');
    if (popup && !popup.classList.contains('hidden')) {
        const clickedInsidePopup = popup.contains(e.target);
        const clickedDisplay = displayEl && displayEl.contains(e.target);
        const clickedPickerTrigger = e.target.closest && e.target.closest('[onclick*="toggleCalcSystemDatePicker"]');
        if (!clickedInsidePopup && !clickedDisplay && !clickedPickerTrigger) {
            popup.classList.add('hidden');
        }
    }
});

function openNativeDatePicker(inputEl) {
    if (!inputEl) return;
    try {
        if (typeof inputEl.showPicker === 'function') {
            inputEl.showPicker();
        }
    } catch (e) {}
}

let globalPickerTargetId = null;
let globalPickerViewYear = 2026;
let globalPickerViewMonth = 10;

function setSystemDateInputValue(inputId, isoStr) {
    const cleanIso = (isoStr && /^\d{4}-\d{2}-\d{2}$/.test(isoStr)) ? isoStr : '';
    const hiddenEl = document.getElementById(inputId);
    const displayEl = document.getElementById(inputId + 'Display');
    if (hiddenEl) hiddenEl.value = cleanIso;
    if (displayEl) displayEl.value = cleanIso ? isoToMMDDYYYY(cleanIso) : '';
}

function openSystemDatePicker(targetInputId, anchorEl) {
    const popup = document.getElementById('globalSystemDatePickerPopup');
    if (!popup) return;

    if (!popup.classList.contains('hidden') && globalPickerTargetId === targetInputId) {
        popup.classList.add('hidden');
        globalPickerTargetId = null;
        return;
    }

    globalPickerTargetId = targetInputId;
    const currentIso = document.getElementById(targetInputId)?.value || getTodayISO();
    const parts = currentIso.split('-');
    if (parts.length === 3) {
        globalPickerViewYear = parseInt(parts[0], 10);
        globalPickerViewMonth = parseInt(parts[1], 10) - 1;
    }

    const clearBtn = document.getElementById('btnGlobalPickerClear');
    if (clearBtn) {
        clearBtn.style.display = (targetInputId === 'filterDate' || targetInputId === 'formUserPortalStartDate' || targetInputId === 'formUserPortalEndDate') ? 'inline-block' : 'none';
    }

    renderGlobalSystemDatePickerGrid();
    popup.classList.remove('hidden');

    const refEl = anchorEl || document.getElementById(targetInputId + 'Display');
    if (refEl && refEl.getBoundingClientRect) {
        const rect = refEl.getBoundingClientRect();
        const popupW = 288;
        const popupH = 290;
        let left = rect.left;
        let top = rect.bottom + 6;
        if (left + popupW > window.innerWidth - 12) left = Math.max(12, window.innerWidth - popupW - 12);
        if (top + popupH > window.innerHeight - 12) top = Math.max(12, rect.top - popupH - 6);
        popup.style.left = left + 'px';
        popup.style.top = top + 'px';
    }
}

function closeGlobalSystemDatePicker() {
    const popup = document.getElementById('globalSystemDatePickerPopup');
    if (popup) popup.classList.add('hidden');
    globalPickerTargetId = null;
}

function changeGlobalPickerMonth(dir) {
    globalPickerViewMonth += dir;
    if (globalPickerViewMonth > 11) { globalPickerViewMonth = 0; globalPickerViewYear++; }
    if (globalPickerViewMonth < 0) { globalPickerViewMonth = 11; globalPickerViewYear--; }
    renderGlobalSystemDatePickerGrid();
}

function pickGlobalSystemDate(isoStr) {
    if (!globalPickerTargetId) return;
    const targetEl = document.getElementById(globalPickerTargetId);
    setSystemDateInputValue(globalPickerTargetId, isoStr);
    closeGlobalSystemDatePicker();
    if (targetEl && typeof targetEl.onchange === 'function') {
        targetEl.onchange();
    } else if (targetEl) {
        targetEl.dispatchEvent(new Event('change'));
    }
}

function selectGlobalPickerToday() {
    pickGlobalSystemDate(getTodayISO());
}

function clearGlobalPickerDate() {
    if (!globalPickerTargetId) return;
    const targetEl = document.getElementById(globalPickerTargetId);
    setSystemDateInputValue(globalPickerTargetId, '');
    closeGlobalSystemDatePicker();
    if (targetEl && typeof targetEl.onchange === 'function') {
        targetEl.onchange();
    } else if (targetEl) {
        targetEl.dispatchEvent(new Event('change'));
    }
}

function renderGlobalSystemDatePickerGrid() {
    const grid = document.getElementById('globalPickerCalendarDays');
    const label = document.getElementById('globalPickerMonthYearLabel');
    if (!grid || !label) return;

    const monthsNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    label.textContent = `${monthsNames[globalPickerViewMonth]} ${globalPickerViewYear}`;

    const selectedIso = globalPickerTargetId ? (document.getElementById(globalPickerTargetId)?.value || '') : '';
    const todayIso = getTodayISO();

    let html = ["S", "M", "T", "W", "T", "F", "S"].map(d =>
        `<div class="text-[10px] font-extrabold text-slate-500 py-1">${d}</div>`
    ).join('');

    const firstDay = new Date(globalPickerViewYear, globalPickerViewMonth, 1).getDay();
    const totalDays = new Date(globalPickerViewYear, globalPickerViewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= totalDays; day++) {
        const iso = `${globalPickerViewYear}-${String(globalPickerViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isSelected = iso === selectedIso;
        const isToday = iso === todayIso;

        let btnClass = "bg-slate-950 text-slate-200 border border-slate-800 hover:border-sky-500";
        if (isSelected) {
            btnClass = "bg-blue-600 text-white border border-blue-400 shadow";
        } else if (isToday) {
            btnClass += " ring-1 ring-amber-400";
        }

        html += `<button type="button" onclick="pickGlobalSystemDate('${iso}')" class="p-1.5 rounded-lg text-[11px] font-mono font-bold transition ${btnClass}">${day}</button>`;
    }

    grid.innerHTML = html;
}

document.addEventListener('click', (e) => {
    const gPopup = document.getElementById('globalSystemDatePickerPopup');
    if (gPopup && !gPopup.classList.contains('hidden')) {
        const inside = gPopup.contains(e.target);
        const onTrigger = e.target.closest && e.target.closest('[onclick*="openSystemDatePicker"]');
        if (!inside && !onTrigger) {
            closeGlobalSystemDatePicker();
        }
    }
    const tPopup = document.getElementById('globalSystemTimePickerPopup');
    if (tPopup && !tPopup.classList.contains('hidden')) {
        const insideT = tPopup.contains(e.target);
        const onTriggerT = e.target.closest && e.target.closest('[onclick*="openSystemTimePicker"]');
        if (!insideT && !onTriggerT) {
            closeGlobalSystemTimePicker();
        }
    }
});

let globalTimePickerTargetId = null;

function formatHHMMTo12Hour(timeStr) {
    const mins = parseTimeToMinutes(timeStr);
    if (mins === null) return '';
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function setSystemTimeInputValue(inputId, timeStr) {
    const mins = parseTimeToMinutes(timeStr);
    const normalized24 = mins !== null
        ? `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
        : '';
    const hiddenEl = document.getElementById(inputId);
    const displayEl = document.getElementById(inputId + 'TimeDisplay');
    if (hiddenEl) hiddenEl.value = normalized24;
    if (displayEl) displayEl.value = normalized24 ? formatHHMMTo12Hour(normalized24) : '';
}

function populateGlobalTimePickerMinutes() {
    const minSel = document.getElementById('globalTimePickerMinute');
    if (!minSel || minSel.options.length > 0) return;
    let html = '';
    for (let m = 0; m < 60; m++) {
        const s = String(m).padStart(2, '0');
        html += `<option value="${s}">${s}</option>`;
    }
    minSel.innerHTML = html;
}

function openSystemTimePicker(targetInputId, anchorEl) {
    const popup = document.getElementById('globalSystemTimePickerPopup');
    if (!popup) return;
    if (!popup.classList.contains('hidden') && globalTimePickerTargetId === targetInputId) {
        popup.classList.add('hidden');
        globalTimePickerTargetId = null;
        return;
    }

    populateGlobalTimePickerMinutes();
    globalTimePickerTargetId = targetInputId;

    const existingVal = document.getElementById(targetInputId)?.value || '';
    const mins = parseTimeToMinutes(existingVal);
    const now = new Date();
    const totalM = mins !== null ? mins : (now.getHours() * 60 + now.getMinutes());
    const h24 = Math.floor(totalM / 60);
    const m = totalM % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;

    const hSel = document.getElementById('globalTimePickerHour');
    const mSel = document.getElementById('globalTimePickerMinute');
    const apSel = document.getElementById('globalTimePickerAmPm');
    if (hSel) hSel.value = String(h12).padStart(2, '0');
    if (mSel) mSel.value = String(m).padStart(2, '0');
    if (apSel) apSel.value = ampm;

    popup.classList.remove('hidden');

    const refEl = anchorEl || document.getElementById(targetInputId + 'TimeDisplay');
    if (refEl && refEl.getBoundingClientRect) {
        const rect = refEl.getBoundingClientRect();
        const popupW = 256;
        const popupH = 190;
        let left = rect.left;
        let top = rect.bottom + 6;
        if (left + popupW > window.innerWidth - 12) left = Math.max(12, window.innerWidth - popupW - 12);
        if (top + popupH > window.innerHeight - 12) top = Math.max(12, rect.top - popupH - 6);
        popup.style.left = left + 'px';
        popup.style.top = top + 'px';
    }
}

function closeGlobalSystemTimePicker() {
    const popup = document.getElementById('globalSystemTimePickerPopup');
    if (popup) popup.classList.add('hidden');
    globalTimePickerTargetId = null;
}

function applyGlobalSystemTimePicker() {
    if (!globalTimePickerTargetId) return;
    const h12 = parseInt(document.getElementById('globalTimePickerHour')?.value || '12', 10);
    const m = parseInt(document.getElementById('globalTimePickerMinute')?.value || '0', 10);
    const ampm = document.getElementById('globalTimePickerAmPm')?.value || 'AM';
    let h24 = h12 % 12;
    if (ampm === 'PM') h24 += 12;
    const hhmm = `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    setSystemTimeInputValue(globalTimePickerTargetId, hhmm);
    closeGlobalSystemTimePicker();
}

function selectGlobalTimePickerNow() {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (globalTimePickerTargetId) {
        setSystemTimeInputValue(globalTimePickerTargetId, hhmm);
    }
    closeGlobalSystemTimePicker();
}

function clearGlobalTimePicker() {
    if (globalTimePickerTargetId) {
        setSystemTimeInputValue(globalTimePickerTargetId, '');
    }
    closeGlobalSystemTimePicker();
}

function mergeSettingsSafely(localOrDefaultSettings, incomingSettings, preferIncomingCategories = false, forceReplaceFromCloud = false) {
    const base = localOrDefaultSettings || {};
    const inc = (incomingSettings && typeof incomingSettings === "object") ? incomingSettings : {};
    const defs = getDefaultSettingsObject();

    const localTs = Number(base._settingsUpdatedAt || 0);
    const incTs = Number(inc._settingsUpdatedAt || 0);
    const incomingIsNewerOrAuthoritative = forceReplaceFromCloud || incTs === 0 || localTs === 0 || incTs >= localTs;

    const mergedGroups = {};
    const hasIncomingGroups = inc.categoryGroups && typeof inc.categoryGroups === "object" && Object.keys(inc.categoryGroups).length > 0;
    const totalIncomingCatsCount = hasIncomingGroups
        ? CATEGORY_GROUPS.reduce((sum, g) => sum + (Array.isArray(inc.categoryGroups?.[g]) ? inc.categoryGroups[g].length : 0), 0)
        : 0;

    // Build case-insensitive lookup of incoming categoryGroups keys
    const incGroupsNorm = {};
    if (hasIncomingGroups) {
        Object.keys(inc.categoryGroups).forEach(rawKey => {
            const arr = Array.isArray(inc.categoryGroups[rawKey]) ? inc.categoryGroups[rawKey] : [];
            const matchedGrp = CATEGORY_GROUPS.find(g => g.toLowerCase() === String(rawKey || '').trim().toLowerCase());
            const targetKey = matchedGrp || "Other concerns";
            if (!incGroupsNorm[targetKey]) incGroupsNorm[targetKey] = [];
            incGroupsNorm[targetKey].push(...arr);
        });
    }
    const totalIncCatsNormalized = CATEGORY_GROUPS.reduce((sum, g) => sum + (incGroupsNorm[g] ? incGroupsNorm[g].length : 0), 0);
    const hasNonEmptyIncomingCats = totalIncCatsNormalized > 0 || (Array.isArray(inc.categories) && inc.categories.length > 0);

    CATEGORY_GROUPS.forEach(grp => {
        const localArr = Array.isArray(base.categoryGroups?.[grp]) ? base.categoryGroups[grp] : [];
        const incArr = Array.isArray(incGroupsNorm[grp]) ? incGroupsNorm[grp] : [];
        let chosen;
        if (forceReplaceFromCloud && hasIncomingGroups && hasNonEmptyIncomingCats) {
            chosen = incArr;
        } else if (preferIncomingCategories && hasIncomingGroups && hasNonEmptyIncomingCats && incomingIsNewerOrAuthoritative) {
            chosen = incArr.length > 0 ? incArr : localArr;
        } else if (hasIncomingGroups) {
            chosen = Array.from(new Set([...localArr, ...incArr]));
        } else {
            chosen = localArr;
        }
        mergedGroups[grp] = Array.from(new Set(chosen.map(x => String(x || '').trim()).filter(Boolean)));
    });

    // Preserve any flat categories from inc.categories that are not yet in any group
    if (Array.isArray(inc.categories) && inc.categories.length > 0) {
        const knownLower = new Set();
        CATEGORY_GROUPS.forEach(grp => {
            mergedGroups[grp].forEach(c => knownLower.add(c.toLowerCase()));
        });
        inc.categories.forEach(rawC => {
            const clean = String(rawC || '').trim();
            if (clean && !knownLower.has(clean.toLowerCase())) {
                mergedGroups["Other concerns"].push(clean);
                knownLower.add(clean.toLowerCase());
            }
        });
    }

    const hasIncomingPlatforms = Array.isArray(inc.platforms) && inc.platforms.length > 0;
    const rawMergedPlatforms = (hasIncomingPlatforms && (forceReplaceFromCloud || incomingIsNewerOrAuthoritative))
        ? inc.platforms
        : (Array.isArray(base.platforms) && base.platforms.length > 0 ? base.platforms : (hasIncomingPlatforms ? inc.platforms : defs.platforms));

    const seenPlatNames = new Set();
    const mergedPlatforms = [];
    rawMergedPlatforms.forEach(p => {
        let platObj;
        if (typeof p === "string") {
            const cleanName = p.trim();
            platObj = { name: cleanName, autoGen: false, prefix: "" };
        } else if (p && typeof p === "object") {
            const cleanName = String(p.name || p.platform || "").trim();
            const autoFlag = (p.autoGen === true || String(p.autoGen).trim().toLowerCase() === "true" || p.autoGen === 1 || String(p.autoGen).trim().toUpperCase() === "YES");
            const rawPrefix = p.prefix !== undefined ? String(p.prefix).trim() : (autoFlag ? "CPAO" : "");
            platObj = {
                name: cleanName,
                autoGen: autoFlag,
                prefix: rawPrefix || (autoFlag ? "CPAO" : "")
            };
        }
        if (platObj && platObj.name) {
            const key = platObj.name.toUpperCase();
            if (!seenPlatNames.has(key)) {
                seenPlatNames.add(key);
                mergedPlatforms.push(platObj);
            }
        }
    });

    const mergedTicketTypes = Array.isArray(inc.ticketTypes) && inc.ticketTypes.length > 0
        ? inc.ticketTypes
        : (base.ticketTypes || AppState.settings.ticketTypes);

    const requiredDefaultAction = "Waiting for further information /documents needed from the client";
    const rawActionsTaken = Array.isArray(inc.actionsTaken) && inc.actionsTaken.length > 0
        ? inc.actionsTaken
        : (base.actionsTaken || AppState.settings.actionsTaken || []);
    const mergedActionsTaken = Array.from(new Set([...rawActionsTaken, requiredDefaultAction]));

    const mergedStatuses = Array.isArray(inc.statuses) && inc.statuses.length > 0
        ? inc.statuses
        : (base.statuses || AppState.settings.statuses);

    const mergedReportCfg = {
        ...(base.reportConfig || {}),
        ...(inc.reportConfig || {})
    };
    ["logo1Url", "logo2Url", "logo3Url"].forEach(k => {
        if (!Object.prototype.hasOwnProperty.call(inc.reportConfig || {}, k) && base.reportConfig?.[k]) {
            mergedReportCfg[k] = base.reportConfig[k];
        }
    });

    const mergedReportCols = {
        ...DEFAULT_REPORT_COLUMNS,
        ...(base.reportColumns || {}),
        ...(inc.reportColumns || {})
    };

    const enableClipboard = inc.enableResponderClipboard !== undefined
        ? !!inc.enableResponderClipboard
        : (base.enableResponderClipboard !== undefined ? !!base.enableResponderClipboard : true);

    const enableFollowups = inc.enableFollowupsTab !== undefined
        ? !!inc.enableFollowupsTab
        : (base.enableFollowupsTab !== undefined ? !!base.enableFollowupsTab : true);
    const pauseLogsFlag = inc.pauseLogsLogging !== undefined
        ? (inc.pauseLogsLogging === true || String(inc.pauseLogsLogging).toLowerCase() === 'true')
        : !!base.pauseLogsLogging;

    const out = {
        ...base,
        ...inc,
        enableResponderClipboard: enableClipboard,
        enableFollowupsTab: enableFollowups,
        pauseLogsLogging: pauseLogsFlag,
        categoryGroups: mergedGroups,
        platforms: mergedPlatforms,
        ticketTypes: mergedTicketTypes,
        actionsTaken: mergedActionsTaken,
        statuses: mergedStatuses,
        endorsementForm: (() => {
            const mergedEndorse = {
                ...(base.endorsementForm || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS),
                ...(inc.endorsementForm || {})
            };
            if (!forceReplaceFromCloud) {
                ["logo1Url", "logo2Url", "logo3Url"].forEach(k => {
                    if (!Object.prototype.hasOwnProperty.call(inc.endorsementForm || {}, k) && base.endorsementForm?.[k]) {
                        mergedEndorse[k] = base.endorsementForm[k];
                    }
                });
            }
            return mergedEndorse;
        })(),
        endorsementDocxTemplateHtml: inc.endorsementDocxTemplateHtml !== undefined ? String(inc.endorsementDocxTemplateHtml || '') : String(base.endorsementDocxTemplateHtml || ''),
        endorsementDocxFileName: inc.endorsementDocxFileName !== undefined ? String(inc.endorsementDocxFileName || '') : String(base.endorsementDocxFileName || ''),
        userPortalSchedules: {
            ...(base.userPortalSchedules && typeof base.userPortalSchedules === 'object' ? base.userPortalSchedules : {}),
            ...(inc.userPortalSchedules && typeof inc.userPortalSchedules === 'object' ? inc.userPortalSchedules : {})
        },
        customAccomplishments: Array.isArray(inc.customAccomplishments)
            ? inc.customAccomplishments
            : (Array.isArray(base.customAccomplishments) ? base.customAccomplishments : []),
        responderSnippets: Array.isArray(inc.responderSnippets)
            ? inc.responderSnippets
            : (Array.isArray(base.responderSnippets) ? base.responderSnippets : undefined),
        pendingTicketEdits: Array.isArray(inc.pendingTicketEdits)
            ? inc.pendingTicketEdits
            : (Array.isArray(base.pendingTicketEdits) ? base.pendingTicketEdits : []),
        editApprovalNotifications: Array.isArray(inc.editApprovalNotifications)
            ? inc.editApprovalNotifications
            : (Array.isArray(base.editApprovalNotifications) ? base.editApprovalNotifications : []),
        reportColumns: mergedReportCols,
        reportConfig: mergedReportCfg,
        preferences: { ...defs.preferences, ...(base.preferences || {}), ...(inc.preferences || {}) },
        notifications: { ...defs.notifications, ...(base.notifications || {}), ...(inc.notifications || {}) },
        security: { ...defs.security, ...(base.security || {}), ...(inc.security || {}) },
        integrations: { ...defs.integrations, ...(base.integrations || {}), ...(inc.integrations || {}) },
        _settingsUpdatedAt: Math.max(Number(base._settingsUpdatedAt || 0), Number(inc._settingsUpdatedAt || 0)) || undefined,
        _superSyncRequestedAt: Math.max(Number(base._superSyncRequestedAt || 0), Number(inc._superSyncRequestedAt || 0)) || undefined,
        _superSyncRequestedBy: String(inc._superSyncRequestedBy || base._superSyncRequestedBy || '').trim() || undefined,
        _forceReloadAt: Math.max(Number(base._forceReloadAt || 0), Number(inc._forceReloadAt || 0)) || undefined,
        _forceReloadBy: String(inc._forceReloadBy || base._forceReloadBy || '').trim() || undefined,
        _latestBuildVersion: String(inc._latestBuildVersion || base._latestBuildVersion || '').trim() || undefined
    };

    const flatCats = [];
    CATEGORY_GROUPS.forEach(grp => {
        (out.categoryGroups[grp] || []).forEach(c => {
            if (c && !flatCats.some(x => x.toLowerCase() === c.toLowerCase())) {
                flatCats.push(c);
            }
        });
    });
    out.categories = flatCats;
    return out;
}

function persistLocalSettingsCache() {
    ensureCategoryGroupsInitialized();
    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(AppState.settings));
    } catch (e) {}
}

function loadLocalSettingsCache() {
    try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                AppState.settings = mergeSettingsSafely(AppState.settings, parsed, true);
            }
        }
    } catch (e) {}
    ensureCategoryGroupsInitialized();
}

function ensureCategoryGroupsInitialized() {
    if (!AppState.settings.categoryGroups || typeof AppState.settings.categoryGroups !== "object") {
        AppState.settings.categoryGroups = {};
    }
    CATEGORY_GROUPS.forEach(grp => {
        if (!Array.isArray(AppState.settings.categoryGroups[grp])) {
            AppState.settings.categoryGroups[grp] = [];
        }
        AppState.settings.categoryGroups[grp] = Array.from(
            new Set(AppState.settings.categoryGroups[grp].map(c => String(c || '').trim()).filter(Boolean))
        );
    });

    syncFlatCategoriesFromGroups();
}

function syncFlatCategoriesFromGroups() {
    const flat = [];
    CATEGORY_GROUPS.forEach(grp => {
        (AppState.settings.categoryGroups[grp] || []).forEach(c => {
            const clean = String(c || '').trim();
            if (clean && !flat.some(existing => existing.toLowerCase() === clean.toLowerCase())) {
                flat.push(clean);
            }
        });
    });
    AppState.settings.categories = flat;
}

function getGroupForCategory(categoryName) {
    ensureCategoryGroupsInitialized();
    const target = String(categoryName || '').trim().toLowerCase();
    if (!target) return "Other concerns";
    for (const grp of CATEGORY_GROUPS) {
        const list = AppState.settings.categoryGroups[grp] || [];
        if (list.some(item => String(item).trim().toLowerCase() === target)) {
            return grp;
        }
    }
    return "Other concerns";
}

function showSystemAlert(title, message, icon = "⚠️") {
    const modal = document.getElementById('systemModal');
    if (!modal) return;
    document.getElementById('systemModalTitleText').textContent = title;
    document.getElementById('systemModalIcon').textContent = icon;
    document.getElementById('systemModalMessage').textContent = message;
    document.getElementById('systemModalButtons').innerHTML = `
        <button type="button" onclick="closeSystemModal()" class="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded shadow">OK</button>
    `;
    modal.style.display = 'flex';
}

function showSystemConfirm(title, message, onConfirm, icon = "❓") {
    const modal = document.getElementById('systemModal');
    if (!modal) return;
    document.getElementById('systemModalTitleText').textContent = title;
    document.getElementById('systemModalIcon').textContent = icon;
    document.getElementById('systemModalMessage').textContent = message;
    document.getElementById('systemModalButtons').innerHTML = `
        <button type="button" onclick="closeSystemModal()" class="px-4 py-2 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 rounded font-semibold">Cancel</button>
        <button type="button" id="systemConfirmYesBtn" class="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded shadow">Confirm</button>
    `;
    document.getElementById('systemConfirmYesBtn').onclick = () => {
        closeSystemModal();
        if (onConfirm) onConfirm();
    };
    modal.style.display = 'flex';
}

function showSystemPrompt(title, message, onSubmit, icon = "🔐", placeholder = "Enter value...") {
    const modal = document.getElementById('systemModal');
    if (!modal) return;
    document.getElementById('systemModalTitleText').textContent = title;
    document.getElementById('systemModalIcon').textContent = icon;
    document.getElementById('systemModalMessage').innerHTML = `
        <p class="mb-2.5">${escapeHtml(message)}</p>
        <input type="password" id="systemModalPromptInput" placeholder="${escapeHtml(placeholder)}" class="w-full bg-slate-950 border border-slate-700 focus:border-sky-500 rounded-lg px-3 py-2 text-xs text-white outline-none" />
    `;
    document.getElementById('systemModalButtons').innerHTML = `
        <button type="button" id="systemPromptCancelBtn" class="px-4 py-2 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 rounded font-semibold">Cancel</button>
        <button type="button" id="systemPromptConfirmBtn" class="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded shadow">Confirm</button>
    `;
    const inputEl = document.getElementById('systemModalPromptInput');
    const confirmAction = () => {
        const val = inputEl ? inputEl.value : "";
        closeSystemModal();
        if (onSubmit) onSubmit(val);
    };
    document.getElementById('systemPromptCancelBtn').onclick = () => {
        closeSystemModal();
        if (onSubmit) onSubmit(null);
    };
    document.getElementById('systemPromptConfirmBtn').onclick = confirmAction;
    if (inputEl) {
        inputEl.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') {
                ev.preventDefault();
                confirmAction();
            }
        });
    }
    modal.style.display = 'flex';
    setTimeout(() => { if (inputEl) inputEl.focus(); }, 20);
}

function closeSystemModal() {
    const modal = document.getElementById('systemModal');
    if (modal) modal.style.display = 'none';
}

function showToast(msg) {
    if (AppState.settings?.notifications && AppState.settings.notifications.toastAlerts === false) {
        return;
    }
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'pointer-events-auto bg-slate-800 text-slate-100 border border-slate-700 text-xs px-3.5 py-2 rounded-lg shadow-xl flex items-center gap-2';
    toast.innerHTML = `<span>✨</span> <span>${escapeHtml(msg)}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

let cloudSyncBannerTimer = null;
let isManualCloudSyncing = false;
let activeCloudWriteCount = 0;
let ticketCloudWriteChain = Promise.resolve();
let lastCloudWriteAt = 0;
let cloudTicketMutationSeq = 0;

const RECENTLY_DELETED_TICKETS_KEY = "LTO_RECENTLY_DELETED_TICKETS_V1";
const RECENTLY_DELETED_TTL_MS = 60000;

function getTicketDeleteKey(t) {
    if (!t || typeof t !== "object") return "";
    const ref = String(t.referralNo || t.ticketNo || "").trim().toLowerCase();
    const dt = String(t.dateReceived || "").trim();
    const comp = String(t.complainantName || "").trim().toLowerCase();
    if (!ref && !dt && !comp) return "";
    return `${ref}|${dt}|${comp}`;
}

function loadRecentlyDeletedTicketsMap() {
    try {
        const raw = localStorage.getItem(RECENTLY_DELETED_TICKETS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        const now = Date.now();
        const cleaned = {};
        let changed = false;
        Object.keys(parsed || {}).forEach(k => {
            if (Number(parsed[k]) > now - RECENTLY_DELETED_TTL_MS) {
                cleaned[k] = Number(parsed[k]);
            } else {
                changed = true;
            }
        });
        if (changed) localStorage.setItem(RECENTLY_DELETED_TICKETS_KEY, JSON.stringify(cleaned));
        return cleaned;
    } catch (e) {
        return {};
    }
}

function markTicketRecentlyDeleted(t) {
    const k = getTicketDeleteKey(t);
    if (!k) return;
    try {
        const map = loadRecentlyDeletedTicketsMap();
        map[k] = Date.now();
        localStorage.setItem(RECENTLY_DELETED_TICKETS_KEY, JSON.stringify(map));
    } catch (e) {}
}

function clearTicketRecentlyDeleted(t) {
    const k = getTicketDeleteKey(t);
    if (!k) return;
    try {
        const map = loadRecentlyDeletedTicketsMap();
        if (map[k]) {
            delete map[k];
            localStorage.setItem(RECENTLY_DELETED_TICKETS_KEY, JSON.stringify(map));
        }
    } catch (e) {}
}

function filterOutRecentlyDeletedTickets(list) {
    const map = loadRecentlyDeletedTicketsMap();
    if (!map || Object.keys(map).length === 0) return Array.isArray(list) ? list : [];
    return (Array.isArray(list) ? list : []).filter(t => {
        const k = getTicketDeleteKey(t);
        return !k || !map[k];
    });
}

function hideCloudSyncSuccessBanner() {
    const banner = document.getElementById('cloudSyncSuccessBanner');
    if (!banner) return;
    banner.classList.add('hidden');
    banner.classList.remove('sync-banner-animate');
    if (cloudSyncBannerTimer) {
        clearTimeout(cloudSyncBannerTimer);
        cloudSyncBannerTimer = null;
    }
}

function showCloudSyncSuccessBanner(title = "Cloud Sync Successful", message = "All cloud settings, schedules, and logs synchronized successfully.", durationMs = 4500) {
    const banner = document.getElementById('cloudSyncSuccessBanner');
    if (!banner) return;
    const titleEl = document.getElementById('cloudSyncBannerTitle');
    const msgEl = document.getElementById('cloudSyncBannerMessage');
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    banner.classList.remove('hidden', 'sync-banner-animate');
    void banner.offsetWidth;
    banner.classList.add('sync-banner-animate');
    if (cloudSyncBannerTimer) clearTimeout(cloudSyncBannerTimer);
    cloudSyncBannerTimer = setTimeout(() => {
        hideCloudSyncSuccessBanner();
    }, durationMs);
}

function getActiveSessionToken() {
    try { return String(sessionStorage.getItem('LTO_SESSION_TOKEN') || '').trim(); } catch (e) { return ''; }
}

let __ltoReauthRedirecting = false;
function isOfflineSessionActive_() {
    try { return sessionStorage.getItem('LTO_OFFLINE_SESSION') === '1'; } catch (e) { return false; }
}

let __ltoOfflineNoticeShown = false;
function handleSessionUnauthorized_(msg) {
    if (isOfflineSessionActive_()) {
        if (!__ltoOfflineNoticeShown) {
            __ltoOfflineNoticeShown = true;
            try {
                if (typeof showToast === 'function') {
                    showToast('Offline Mode active — your encoded tickets stay queued. Please sign in again once server is back.');
                }
            } catch (e) {}
        }
        return;
    }
    if (__ltoReauthRedirecting) return;
    __ltoReauthRedirecting = true;
    try {
        if (typeof showToast === 'function') {
            showToast(msg || 'Your session has expired. Please sign in again. Queued items are kept safe.');
        }
    } catch (e) {}
    try {
        sessionStorage.removeItem('LTO_SESSION_TOKEN');
        sessionStorage.removeItem('LTO_ACTIVE_USER');
    } catch (e) {}
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1200);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    let finalUrl = String(url || '');
    const finalOptions = { ...options };
    const isScriptUrl = /script\.google\.com|script\.googleusercontent\.com/i.test(finalUrl);
    const token = isScriptUrl ? getActiveSessionToken() : '';

    if (isScriptUrl && token) {
        const method = String(finalOptions.method || 'GET').toUpperCase();
        if (method === 'GET') {
            if (!/[?&](sessionToken|token)=/i.test(finalUrl)) {
                finalUrl += (finalUrl.includes('?') ? '&' : '?') + 'sessionToken=' + encodeURIComponent(token);
            }
        } else if (typeof finalOptions.body === 'string' && finalOptions.body.trim().startsWith('{')) {
            try {
                const parsed = JSON.parse(finalOptions.body);
                if (parsed && typeof parsed === 'object' && !parsed.sessionToken) {
                    parsed.sessionToken = token;
                    finalOptions.body = JSON.stringify(parsed);
                }
            } catch (e) {}
        }
    }

    try {
        const resp = await fetch(finalUrl, {
            ...finalOptions,
            mode: 'cors',
            credentials: 'omit',
            cache: 'no-store',
            ...(controller ? { signal: controller.signal } : {})
        });
        if (isScriptUrl && resp && resp.ok && typeof resp.clone === 'function') {
            resp.clone().text().then(txt => {
                if (txt && txt.includes('"unauthorized":true')) {
                    handleSessionUnauthorized_();
                }
            }).catch(() => {});
        }
        return resp;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

function executeSystemLogout() {
    persistLocalSettingsCache();
    saveOffDatesStorage(false);
    try {
        const tok = getActiveSessionToken();
        if (tok && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
            navigator.sendBeacon(
                getActiveSettingsAppsScriptUrl(),
                new Blob([JSON.stringify({ action: 'logout', sessionToken: tok })], { type: 'text/plain;charset=utf-8' })
            );
        }
    } catch (e) {}
    sessionStorage.clear();
    localStorage.removeItem('LTO_ACTIVE_USER');
    window.location.href = 'login.html';
}

function getTodayISO() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getTodayMMDDYYYY() {
    const now = new Date();
    return `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}/${now.getFullYear()}`;
}

function isoToMMDDYYYY(isoStr) {
    if (!isoStr) return '';
    if (isoStr.includes('/')) return isoStr;
    const parts = isoStr.split('-');
    if (parts.length === 3) return `${parts[1].padStart(2, '0')}/${parts[2].padStart(2, '0')}/${parts[0]}`;
    return isoStr;
}

function mmddyyyyToISO(mdyStr) {
    if (!mdyStr) return getTodayISO();
    if (mdyStr.includes('-') && mdyStr.length === 10) return mdyStr;
    const parts = mdyStr.split('/');
    if (parts.length === 3) return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
    return getTodayISO();
}

function formatCleanDate(val) {
    if (!val) return '';
    const str = String(val).replace(/^'/, '').trim();
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(str)) {
        const p = str.split('/');
        return `${p[0].padStart(2, '0')}/${p[1].padStart(2, '0')}/${p[2]}`;
    }
    if (str.includes('GMT') || str.includes('Standard') || (str.includes('T') && !isNaN(Date.parse(str)))) {
        const d = new Date(str);
        if (!isNaN(d.getTime())) return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return isoToMMDDYYYY(str);
    return str;
}

function onLogsFilterDateChange() {
    const dateVal = String(document.getElementById('filterDate')?.value || '').trim();
    if (isAutoMonthlyTabsEnabled() && /^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
        const targetMonth = dateVal.slice(0, 7);
        const curMonth = getCurrentYYYYMM();
        activeLogsSheetOverride = (targetMonth !== curMonth) ? targetMonth : "";
        renderLogsSheetSelectorUI();
        if (targetMonth !== lastLoadedLogsSheetName && navigator.onLine !== false) {
            updateSyncStatusBadge("syncing", `🔄 Loading ${targetMonth}...`);
            fetchFromGoogleSheets();
            return;
        }
    }
    renderTable();
}

function setFilterDateToday() {
    activeLogsSheetOverride = "";
    setSystemDateInputValue('filterDate', getTodayISO());
    renderLogsSheetSelectorUI();
    if (isAutoMonthlyTabsEnabled() && lastLoadedLogsSheetName && lastLoadedLogsSheetName !== getActiveLogsWorksheetName() && navigator.onLine !== false) {
        fetchFromGoogleSheets();
        return;
    }
    renderTable();
}

function clearDateFilter() {
    activeLogsSheetOverride = "";
    setSystemDateInputValue('filterDate', '');
    renderLogsSheetSelectorUI();
    if (isAutoMonthlyTabsEnabled() && lastLoadedLogsSheetName && lastLoadedLogsSheetName !== getActiveLogsWorksheetName() && navigator.onLine !== false) {
        fetchFromGoogleSheets();
        return;
    }
    renderTable();
}

function setFormDateToday() {
    setSystemDateInputValue('formDateReceived', getTodayISO());
    autoGenTicketNo(false);
}

function isSuperAdmin() { return currentUser && (currentUser.role || "").toLowerCase() === "super admin"; }
function isAdminTL() { return currentUser && ((currentUser.role || "").toLowerCase() === "admintl" || isSuperAdmin()); }
function canEditDeleteEndorseTickets() { return isSuperAdmin() || isAdminTL(); }
function canViewTicketDetails() { return !!currentUser; }
function canUserGenerateReports() { return isSuperAdmin() || isAdminTL() || (currentUser && currentUser.canReports === true); }
function canUserDeleteLogs() { return isSuperAdmin() || isAdminTL(); }
function canUserManageUsers() { return isSuperAdmin() || (currentUser && currentUser.canManageUsers === true); }
function canUserAccessSettings() { return isSuperAdmin() || (currentUser && currentUser.canAccessSettings === true); }
function canUserEditWorkdayOffDates() { return isSuperAdmin() || isAdminTL(); }
function isResponderClipboardEnabled() { return AppState.settings?.enableResponderClipboard !== false; }
function isFollowupsTabEnabled() { return (AppState.settings?.enableFollowupsTab !== false) && (isSuperAdmin() || !currentUser || currentUser.canFollowups !== false); }
function isLogsPausedGlobally() { return AppState.settings?.pauseLogsLogging === true; }
function isLogsPausedForCurrentUser() { return isLogsPausedGlobally() && !isSuperAdmin(); }

async function togglePauseLogsState() {
    if (!isSuperAdmin()) {
        showSystemAlert("Access Restricted", "Only Super Admin can pause or resume logging.", "🔒");
        return;
    }
    const btn = document.getElementById('btnTogglePauseLogs');
    if (btn && btn.disabled) return;
    if (btn) btn.disabled = true;

    const nextPaused = !isLogsPausedGlobally();
    AppState.settings.pauseLogsLogging = nextPaused;
    if (!canEditGlobalSettings && allowPendingEditsOnly) {
        try {
            const scriptUrlCheck = getActiveSettingsAppsScriptUrl();
            const cachedGetAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY) || "getSettings";
            const resp = await fetchWithTimeout(`${scriptUrlCheck}?action=${encodeURIComponent(cachedGetAct)}&sheet=Settings&t=${Date.now()}`, { method: "GET" }, 8000);
            if (resp.ok) {
                const rawTxt = await resp.text();
                let parsed = null;
                try { parsed = rawTxt ? JSON.parse(rawTxt) : null; } catch (e) { parsed = rawTxt; }
                const latestCloud = parseCloudSettingsResponse(parsed);
                if (latestCloud) {
                    const myPendingEdits = Array.isArray(AppState.settings.pendingTicketEdits) ? AppState.settings.pendingTicketEdits : [];
                    AppState.settings = mergeSettingsSafely(AppState.settings, latestCloud, true, true);
                    const seenIds = new Set((AppState.settings.pendingTicketEdits || []).map(x => x && x.id).filter(Boolean));
                    myPendingEdits.forEach(x => { if (x && x.id && !seenIds.has(x.id)) AppState.settings.pendingTicketEdits.push(x); });
                }
            }
        } catch (e) {}
    }
    AppState.settings._settingsUpdatedAt = Date.now();
    persistLocalSettingsCache();
    updateUIPrivileges();

    try {
        const ok = await saveAllSettingsToCloud(true);
        if (ok) {
            showToast(nextPaused ? "⏸️ Ticket logging PAUSED for all admin accounts." : "▶️ Ticket logging RESUMED for all admin accounts.");
        } else {
            showToast("⚠️ Cloud sync failed for Pause Logs (" + (lastSettingsSyncError || "Check Web App /exec URL") + ").", "error");
        }
    } finally {
        if (btn) btn.disabled = false;
    }
}

function updateUIPrivileges() {
    const btnReports = document.getElementById('tabBtnReports');
    const btnDirectory = document.getElementById('tabBtnDirectory');
    const btnTemplate = document.getElementById('tabBtnTemplate');
    const btnUsers = document.getElementById('tabBtnUsers');
    const btnSettings = document.getElementById('tabBtnSettings');
    const btnClipboard = document.getElementById('tabBtnClipboard');
    const btnFollowups = document.getElementById('tabBtnFollowups');
    const btnApprovals = document.getElementById('tabBtnApprovals');
    const btnAccomplishment = document.getElementById('tabBtnAccomplishment');
    const btnBackendSheet = document.getElementById('btnOpenBackendSheet');
    if (btnBackendSheet) { btnBackendSheet.href = "https://docs.google.com/spreadsheets/d/1iZRRQhjPTGnXxBp9DsvEzB5BCkCLtBEMV3O2cuwy2ZU/edit?gid=481048906#gid=481048906"; btnBackendSheet.style.display = isSuperAdmin() ? 'inline-flex' : 'none'; }

    const hasReportAccess = canUserGenerateReports();
    const logsTabGroup = document.getElementById('logsSheetSelectorGroup');
    if (logsTabGroup) logsTabGroup.classList.toggle('hidden', !(isSuperAdmin() || isAdminTL()));
    const hasDirectoryAccess = isAdminTL() || isSuperAdmin();
    const hasTemplateAccess = isAdminTL() || isSuperAdmin();
    const hasUserAccess = canUserManageUsers();
    const hasSettingsAccess = canUserAccessSettings();
    const clipboardEnabled = isResponderClipboardEnabled();
    const followupsEnabled = isFollowupsTabEnabled();

    const canEditOffDates = canUserEditWorkdayOffDates();
    if (!canEditOffDates) {
        document.body.classList.add('role-normal-admin');
    } else {
        document.body.classList.remove('role-normal-admin');
    }

    const btnResetOffDates = document.getElementById('btnResetOffDates');
    if (btnResetOffDates) btnResetOffDates.style.display = canEditOffDates ? 'inline-flex' : 'none';
    const offDatesHint = document.getElementById('offDatesToggleHint');
    if (offDatesHint) {
        offDatesHint.textContent = canEditOffDates
            ? 'Click calendar days to toggle On/Off'
            : 'View-only schedule (AdminTL / Super Admin only)';
    }

    if (btnAccomplishment) btnAccomplishment.style.display = 'flex';
    if (btnClipboard) {
        btnClipboard.style.display = clipboardEnabled ? 'flex' : 'none';
        if (!clipboardEnabled) {
            const clipView = document.getElementById('viewClipboard');
            if (clipView && clipView.style.display !== 'none') {
                switchMainTab('logs');
            }
        }
    }
    if (btnFollowups) {
        btnFollowups.style.display = followupsEnabled ? 'flex' : 'none';
        if (!followupsEnabled) {
            const fuView = document.getElementById('viewFollowups');
            if (fuView && fuView.style.display !== 'none') {
                switchMainTab('logs');
            }
        }
    }
    const hasApprovalAccess = isSuperAdmin() || isAdminTL();
    if (btnApprovals) {
        btnApprovals.style.display = hasApprovalAccess ? 'flex' : 'none';
        if (!hasApprovalAccess) {
            const apvView = document.getElementById('viewApprovals');
            if (apvView && apvView.style.display !== 'none') {
                switchMainTab('logs');
            }
        }
    }
    const globalFollowupsEnabled = AppState.settings?.enableFollowupsTab !== false;
    const fuToggleEl = document.getElementById('cfgEnableFollowupsTab');
    const fuStatusEl = document.getElementById('cfgFollowupsTabStatusLabel');
    if (fuToggleEl) fuToggleEl.checked = globalFollowupsEnabled;
    if (fuStatusEl) {
        fuStatusEl.textContent = globalFollowupsEnabled ? 'ENABLED' : 'DISABLED (OFF)';
        fuStatusEl.className = globalFollowupsEnabled
            ? 'ml-1 text-[10px] font-extrabold text-emerald-400 uppercase'
            : 'ml-1 text-[10px] font-extrabold text-rose-400 uppercase';
    }

    const clipToggleEl = document.getElementById('cfgEnableResponderClipboard');
    const clipStatusEl = document.getElementById('cfgResponderClipboardStatusLabel');
    if (clipToggleEl) clipToggleEl.checked = clipboardEnabled;
    if (clipStatusEl) {
        clipStatusEl.textContent = clipboardEnabled ? 'ENABLED' : 'DISABLED (OFF)';
        clipStatusEl.className = clipboardEnabled
            ? 'ml-2.5 text-xs font-extrabold text-emerald-400 uppercase'
            : 'ml-2.5 text-xs font-extrabold text-rose-400 uppercase';
    }

    if (btnReports) btnReports.style.display = hasReportAccess ? 'flex' : 'none';
    if (btnDirectory) btnDirectory.style.display = hasDirectoryAccess ? 'flex' : 'none';
    if (btnTemplate) btnTemplate.style.display = hasTemplateAccess ? 'flex' : 'none';
    if (btnUsers) btnUsers.style.display = hasUserAccess ? 'flex' : 'none';
    if (btnSettings) btnSettings.style.display = hasSettingsAccess ? 'flex' : 'none';
    const btnForceRefreshAll = document.getElementById('btnForceRefreshAll');
    if (btnForceRefreshAll) btnForceRefreshAll.style.display = isSuperAdmin() ? 'inline-flex' : 'none';
    const pausedGlobally = isLogsPausedGlobally();
    const btnPauseLogs = document.getElementById('btnTogglePauseLogs');
    if (btnPauseLogs) {
        btnPauseLogs.style.display = isSuperAdmin() ? 'inline-flex' : 'none';
        const pIcon = document.getElementById('btnTogglePauseLogsIcon');
        const pText = document.getElementById('btnTogglePauseLogsText');
        if (pausedGlobally) {
            if (pIcon) pIcon.textContent = '▶️';
            if (pText) pText.textContent = 'Resume Logs';
            btnPauseLogs.className = 'px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/60 text-xs font-extrabold shadow transition flex items-center gap-1.5 cursor-pointer animate-pulse';
        } else {
            if (pIcon) pIcon.textContent = '⏸️';
            if (pText) pText.textContent = 'Pause Logs';
            btnPauseLogs.className = 'px-3 py-1.5 rounded-lg bg-amber-600/90 hover:bg-amber-500 text-white border border-amber-400/60 text-xs font-extrabold shadow transition flex items-center gap-1.5 cursor-pointer';
        }
    }
    const pausedBanner = document.getElementById('logsPausedBanner');
    if (pausedBanner) {
        pausedBanner.classList.toggle('hidden', !pausedGlobally);
    }
    const resumeBannerBtn = document.getElementById('btnResumeLogsFromBanner');
    if (resumeBannerBtn) {
        resumeBannerBtn.style.display = (pausedGlobally && isSuperAdmin()) ? 'inline-flex' : 'none';
    }
    const btnNewLog = document.getElementById('btnNewLog');
    if (btnNewLog) {
        const blocked = isLogsPausedForCurrentUser();
        btnNewLog.classList.toggle('opacity-50', blocked);
        btnNewLog.classList.toggle('cursor-not-allowed', blocked);
        btnNewLog.title = blocked ? 'Logging is temporarily paused by Super Admin' : 'Add New Ticket Log';
    }
}

async function toggleGlobalResponderClipboard(enabled) {
    AppState.settings.enableResponderClipboard = !!enabled;
    persistLocalSettingsCache();
    updateUIPrivileges();
    const synced = await saveAllSettingsToCloud(true);
    if (synced) {
        markSettingsDirty(false);
        showToast(enabled ? "Responder Clipboard enabled for all users." : "Responder Clipboard turned OFF for all users.");
    } else {
        showToast("⚠️ Saved locally, but failed to sync to cloud: " + (lastSettingsSyncError || "Check connection"), "error");
    }
}

async function toggleGlobalFollowupsTab(enabled) {
    AppState.settings.enableFollowupsTab = !!enabled;
    persistLocalSettingsCache();
    updateUIPrivileges();
    const synced = await saveAllSettingsToCloud(true);
    if (synced) {
        markSettingsDirty(false);
        showToast(enabled ? "For Follow-ups tab enabled for all users." : "For Follow-ups tab turned OFF for all users.");
    } else {
        showToast("⚠️ Saved locally, but failed to sync to cloud: " + (lastSettingsSyncError || "Check connection"), "error");
    }
}

function loadPendingSyncQueue() {
    try {
        const raw = localStorage.getItem(PENDING_SYNC_QUEUE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        }
    } catch (e) {}
    return [];
}

function mirrorPendingQueueToIndexedDB(queue) {
    try {
        if (typeof indexedDB === 'undefined') return;
        const req = indexedDB.open("LTO_QUEUE_BACKUP_DB", 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("queueStore")) {
                db.createObjectStore("queueStore", { keyPath: "id" });
            }
        };
        req.onsuccess = () => {
            try {
                const db = req.result;
                const tx = db.transaction("queueStore", "readwrite");
                tx.objectStore("queueStore").put({ id: "pending_sync", items: Array.isArray(queue) ? queue : [], updatedAt: Date.now() });
            } catch (e) {}
        };
    } catch (e) {}
}

function restorePendingQueueFromIndexedDBIfNeeded() {
    try {
        if (typeof indexedDB === 'undefined') return;
        const localQ = loadPendingSyncQueue();
        if (localQ.length > 0) return;
        const req = indexedDB.open("LTO_QUEUE_BACKUP_DB", 1);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("queueStore")) {
                db.createObjectStore("queueStore", { keyPath: "id" });
            }
        };
        req.onsuccess = () => {
            try {
                const db = req.result;
                const tx = db.transaction("queueStore", "readonly");
                const getReq = tx.objectStore("queueStore").get("pending_sync");
                getReq.onsuccess = () => {
                    const rec = getReq.result;
                    if (rec && Array.isArray(rec.items) && rec.items.length > 0 && loadPendingSyncQueue().length === 0) {
                        savePendingSyncQueue(rec.items);
                        if (navigator.onLine !== false) {
                            flushPendingSyncQueue(true);
                        }
                    }
                };
            } catch (e) {}
        };
    } catch (e) {}
}

function savePendingSyncQueue(queue) {
    const cleanQ = Array.isArray(queue) ? queue : [];
    try {
        localStorage.setItem(PENDING_SYNC_QUEUE_KEY, JSON.stringify(cleanQ));
    } catch (e) {}
    mirrorPendingQueueToIndexedDB(cleanQ);
    updateSyncStatusBadge();
}

function enqueuePendingTicketSync(ticketObj, isEditing, targetRowIdx, scheduleRetry = true) {
    const queue = loadPendingSyncQueue();
    const clientKey = `${String(ticketObj.referralNo || '').trim().toLowerCase()}|${String(ticketObj.dateReceived || '').trim()}|${String(ticketObj.complainantName || '').trim().toLowerCase()}`;
    const existingIdx = isEditing
        ? queue.findIndex(item => item.isEditing && item.clientKey === clientKey)
        : queue.findIndex(item => !item.isEditing && item.clientKey === clientKey && String(item.ticketObj?.ticketDetails || '').trim() === String(ticketObj.ticketDetails || '').trim());
    const entry = {
        queueId: (existingIdx >= 0 && queue[existingIdx].queueId) ? queue[existingIdx].queueId : (`Q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`),
        clientKey,
        ticketObj: { ...ticketObj },
        isEditing: !!isEditing,
        targetRowIdx: targetRowIdx || null,
        updatedAt: Date.now()
    };
    if (existingIdx >= 0) {
        queue[existingIdx] = entry;
    } else {
        queue.push(entry);
    }
    savePendingSyncQueue(queue);
    if (scheduleRetry && typeof window !== 'undefined') {
        if (window.__ltoQueueRetryTimer) clearTimeout(window.__ltoQueueRetryTimer);
        window.__ltoQueueRetryTimer = setTimeout(() => {
            if (navigator.onLine !== false && !isFlushingSyncQueue && !isSavingTicket && activeCloudWriteCount === 0 && loadPendingSyncQueue().length > 0) {
                flushPendingSyncQueue(true);
            }
        }, 600);
    }
}

function removePendingTicketSync(clientKeyOrQueueId) {
    const queue = loadPendingSyncQueue().filter(item => item.queueId !== clientKeyOrQueueId && item.clientKey !== clientKeyOrQueueId);
    savePendingSyncQueue(queue);
}

function reconcilePendingQueueWithCloudRows(cloudTickets) {
    const queue = loadPendingSyncQueue();
    if (!queue.length || !Array.isArray(cloudTickets) || !cloudTickets.length) return 0;

    let reconciledCount = 0;
    const remaining = queue.filter(qItem => {
        if (qItem.isEditing) return true;
        const t = qItem.ticketObj;
        if (!t) return false;
        const refLower = String(t.referralNo || '').trim().toLowerCase();
        const dateClean = String(t.dateReceived || '').trim();
        const compLower = String(t.complainantName || '').trim().toLowerCase();
        const tAdminLower = String(t.adminNo || '').trim().toLowerCase();
        const tDetLower = String(t.ticketDetails || '').trim().toLowerCase();
        const existsInCloud = cloudTickets.some(ct => {
            const cAdmin = String(ct.adminNo || '').trim().toLowerCase();
            if (tAdminLower && cAdmin && cAdmin !== tAdminLower) return false;
            const cRef = String(ct.referralNo || '').trim().toLowerCase();
            const cDate = String(ct.dateReceived || '').trim();
            const cComp = String(ct.complainantName || '').trim().toLowerCase();
            const cDet = String(ct.ticketDetails || '').trim().toLowerCase();
            // Only reconcile automatically when referralNo explicitly matches in cloud
            if (refLower && cRef === refLower) {
                const dateMatches = !dateClean || !cDate || cDate === dateClean;
                const compMatches = !compLower || !cComp || cComp === compLower;
                const detMatches = !tDetLower || !cDet || cDet === tDetLower;
                return dateMatches && compMatches && detMatches;
            }
            return false;
        });
        if (existsInCloud) {
            reconciledCount++;
            return false;
        }
        return true;
    });

    if (reconciledCount > 0) {
        savePendingSyncQueue(remaining);
    }
    return reconciledCount;
}

function mergeQueuedTicketsIntoList(ticketList) {
    const queue = loadPendingSyncQueue();
    if (!queue.length) return ticketList;

    const merged = [...ticketList];
    queue.forEach(qItem => {
        const t = qItem.ticketObj;
        if (!t) return;
        const idx = merged.findIndex(item =>
            String(item.referralNo || '').trim().toLowerCase() === String(t.referralNo || '').trim().toLowerCase() &&
            String(item.dateReceived || '').trim() === String(t.dateReceived || '').trim()
        );
        if (idx >= 0) {
            merged[idx] = { ...merged[idx], ...t };
        } else {
            merged.push({ ...t });
        }
    });
    return merged;
}

const PENDING_DELETE_QUEUE_KEY = "LTO_PENDING_DELETE_QUEUE_V1";

function loadPendingDeleteQueue() {
    try {
        const raw = localStorage.getItem(PENDING_DELETE_QUEUE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function savePendingDeleteQueue(list) {
    try {
        localStorage.setItem(PENDING_DELETE_QUEUE_KEY, JSON.stringify(Array.isArray(list) ? list : []));
    } catch (e) {}
}

function enqueuePendingDeleteSync(item) {
    if (!item) return;
    const list = loadPendingDeleteQueue();
    const key = `${String(item.referralNo || '').trim().toLowerCase()}|${String(item.dateReceived || '').trim()}|${String(item.complainantName || '').trim().toLowerCase()}`;
    if (!list.some(x => x && x._delKey === key)) {
        list.push({ ...item, _delKey: key, queuedAt: Date.now() });
        savePendingDeleteQueue(list);
    }
}

let activeFlushSyncPromise = null;

async function triggerGlobalQueueSyncSignal(syncAtTs = Date.now()) {
    try {
        const ts = Number(syncAtTs) || Date.now();
        localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(ts));
        await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "requestGlobalQueueSync", syncAt: ts })
        }, 6000);
        return true;
    } catch (e) {
        return false;
    }
}

async function flushPendingSyncQueue(silent = true, options = {}) {
    const forceWait = !!(options && options.forceWait) || !silent;
    if (isFlushingSyncQueue && activeFlushSyncPromise) {
        try { await activeFlushSyncPromise; } catch (e) {}
        if (!forceWait || loadPendingSyncQueue().length === 0) return;
    }
    if (isSavingTicket || activeCloudWriteCount > 0) {
        if (!forceWait) return;
        if (typeof ticketCloudWriteChain !== 'undefined' && ticketCloudWriteChain && typeof ticketCloudWriteChain.then === 'function') {
            await Promise.race([
                ticketCloudWriteChain.catch(() => {}),
                new Promise(r => setTimeout(r, 8000))
            ]);
        }
    }
    if (hasPendingSettingsSync()) {
        if (isSuperAdmin() || isAdminTL() || canUserAccessSettings()) {
            saveAllSettingsToCloud(true);
        } else {
            setPendingSettingsSync(false);
        }
    }
    const pendingDeletes = loadPendingDeleteQueue();
    if (pendingDeletes.length > 0) {
        try {
            const delResp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    action: "batchDeleteLogs",
                    sheet: getActiveLogsWorksheetName(),
                    autoMonthlyTabs: isAutoMonthlyTabsEnabled(),
                    items: pendingDeletes
                })
            }, 30000);
            if (delResp.ok) {
                const delJson = await delResp.json().catch(() => ({}));
                if (delJson && delJson.success && Array.isArray(delJson.results)) {
                    const remainingDels = pendingDeletes.filter((d, idx) => {
                        const r = delJson.results[idx];
                        if (!r) return true;
                        if (r.success) return false;
                        const errLow = String(r.error || '').toLowerCase();
                        if (errLow.includes('not found') || errLow.includes('no log rows')) return false;
                        return true;
                    });
                    savePendingDeleteQueue(remainingDels);
                }
            }
        } catch (e) {}
    }
    const queue = loadPendingSyncQueue();
    if (!queue.length) {
        updateSyncStatusBadge((hasPendingSettingsSync() || loadPendingDeleteQueue().length > 0) ? "queued" : "synced");
        return;
    }

    isFlushingSyncQueue = true;
    updateSyncStatusBadge("syncing");
    const runFlush = (async () => {
        let syncedCount = 0;
        let rowIndexUpdated = false;
        const syncBtn = document.getElementById('btnSyncNow');
        const reportQueueProgress = () => {
            const rem = loadPendingSyncQueue().length;
            if (rem > 0) {
                updateSyncStatusBadge("queued", `⏳ Cloud: Queued (${rem})`);
                if (isManualCloudSyncing && syncBtn) {
                    syncBtn.innerHTML = `<span>⏳</span> <span>Flushing (${rem})</span>`;
                }
            } else {
                updateSyncStatusBadge("syncing", "🔄 Cloud: Syncing...");
            }
        };
        reportQueueProgress();
        try {
            let remainingItems = [...queue];
            const addItems = remainingItems.filter(q => !q.isEditing && q.ticketObj);
            const BATCH_CHUNK = 50;
            for (let bStart = 0; bStart < addItems.length; bStart += BATCH_CHUNK) {
                const batchSlice = addItems.slice(bStart, bStart + BATCH_CHUNK);
                try {
                    const batchPayload = {
                        action: "batchAddLogs",
                        sheet: getActiveLogsWorksheetName(),
                        autoMonthlyTabs: isAutoMonthlyTabsEnabled(),
                        requesterRole: currentUser && currentUser.role ? currentUser.role : "",
                        items: batchSlice.map(q => buildTicketPayload("addLog", q.targetRowIdx, q.ticketObj))
                    };
                    const resp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
                        method: "POST",
                        headers: { "Content-Type": "text/plain;charset=utf-8" },
                        body: JSON.stringify(batchPayload)
                    }, 35000);
                    if (resp.ok) {
                        const rawText = await resp.text();
                        let resJson = {};
                        try { resJson = rawText ? JSON.parse(rawText) : {}; } catch (e) {}
                        if (resJson && resJson.success && Array.isArray(resJson.results)) {
                            const syncedKeys = new Set();
                            batchSlice.forEach((qItem, idx) => {
                                const r = resJson.results[idx];
                                if (r && r.success) {
                                    const rmKey = qItem.queueId || qItem.clientKey;
                                    syncedKeys.add(rmKey);
                                    removePendingTicketSync(rmKey);
                                    syncedCount++;
                                    const qRefLower = String(qItem.ticketObj.referralNo || '').trim().toLowerCase();
                                    const qDate = String(qItem.ticketObj.dateReceived || '').trim();
                                    if (r.duplicate === true) {
                                        const existingRefLower = String(r.existingReferralNo || '').trim().toLowerCase();
                                        const hasOtherMatch = AppState.tickets.some(item =>
                                            (r.rowIndex && Number(item.rowIndex) === Number(r.rowIndex)) ||
                                            (existingRefLower && String(item.referralNo || '').trim().toLowerCase() === existingRefLower)
                                        );
                                        if (hasOtherMatch || (existingRefLower && existingRefLower !== qRefLower)) {
                                            let removedDup = false;
                                            AppState.tickets = AppState.tickets.filter(item => {
                                                if (!removedDup &&
                                                    String(item.referralNo || '').trim().toLowerCase() === qRefLower &&
                                                    String(item.dateReceived || '').trim() === qDate) {
                                                    removedDup = true;
                                                    return false;
                                                }
                                                return true;
                                            });
                                            if (removedDup) rowIndexUpdated = true;
                                        }
                                    } else {
                                        const savedIdx = AppState.tickets.findIndex(item =>
                                            String(item.referralNo || '').trim().toLowerCase() === qRefLower &&
                                            String(item.dateReceived || '').trim() === qDate
                                        );
                                        if (savedIdx >= 0 && r.rowIndex) {
                                            AppState.tickets[savedIdx].rowIndex = r.rowIndex;
                                            if (r.sheetName) AppState.tickets[savedIdx]._sheetName = r.sheetName;
                                            rowIndexUpdated = true;
                                        }
                                    }
                                }
                            });
                            remainingItems = remainingItems.filter(q => !syncedKeys.has(q.queueId || q.clientKey));
                            reportQueueProgress();
                        }
                    }
                } catch (e) {}
            }

            // Process remaining items sequentially to avoid ScriptLock contention
            for (let i = 0; i < remainingItems.length; i++) {
                const qItem = remainingItems[i];
                const storageKey = qItem.isEditing ? LAST_WORKING_UPDATE_ACTION_KEY : LAST_WORKING_ADD_ACTION_KEY;
                const cachedAction = localStorage.getItem(storageKey);
                const actionCandidates = Array.from(new Set(
                    (qItem.isEditing
                        ? [cachedAction, "updateLog", "updateTicket", "update", "editLog", "edit", "saveLog", "save"]
                        : [cachedAction, "addLog", "addTicket", "createLog", "createTicket", "create", "add", "insert", "append", "saveLog", "save"]
                    ).filter(Boolean)
                ));

                for (const act of actionCandidates) {
                    try {
                        const { resData, errMsg } = await sendTicketPayloadToAppsScript(act, qItem.targetRowIdx, qItem.ticketObj, 0, 25000);
                        if (!errMsg) {
                            localStorage.setItem(storageKey, act);
                            removePendingTicketSync(qItem.queueId || qItem.clientKey);
                            syncedCount++;
                            reportQueueProgress();
                            const savedIdx = AppState.tickets.findIndex(item =>
                                String(item.referralNo || '').trim().toLowerCase() === String(qItem.ticketObj.referralNo || '').trim().toLowerCase()
                            );
                            if (savedIdx >= 0 && resData && resData.rowIndex) {
                                AppState.tickets[savedIdx].rowIndex = resData.rowIndex;
                                rowIndexUpdated = true;
                            }
                            if (!silent) {
                                showToast(`Queued entry ${qItem.ticketObj.referralNo} synchronized with Google Sheets.`);
                            }
                            break;
                        }
                        if (!isUnknownActionErrorMessage(errMsg)) {
                            break;
                        }
                    } catch (e) {
                        if (act === cachedAction) break;
                    }
                }
            }
            if (rowIndexUpdated) {
                saveStorage();
                renderTable();
                updateKPIs();
            }
            if (syncedCount > 0 && loadPendingSyncQueue().length === 0 && !isManualCloudSyncing) {
                showCloudSyncSuccessBanner(
                    "Cloud Sync Successful",
                    `${syncedCount} queued ticket${syncedCount > 1 ? 's' : ''} synchronized with Google Sheets.`
                );
            }
        } finally {
            isFlushingSyncQueue = false;
            const remAfterFlush = loadPendingSyncQueue().length;
            updateSyncStatusBadge(remAfterFlush > 0 ? "queued" : "synced");
            if (remAfterFlush > 0 && typeof window !== 'undefined' && navigator.onLine !== false) {
                if (window.__ltoQueueRetryTimer) clearTimeout(window.__ltoQueueRetryTimer);
                window.__ltoQueueRetryTimer = setTimeout(() => {
                    if (navigator.onLine !== false && !isFlushingSyncQueue && !isSavingTicket && activeCloudWriteCount === 0 && loadPendingSyncQueue().length > 0) {
                        flushPendingSyncQueue(true);
                    }
                }, 2000);
            }
        }
    })();

    activeFlushSyncPromise = runFlush;
    try {
        await runFlush;
    } finally {
        if (activeFlushSyncPromise === runFlush) activeFlushSyncPromise = null;
    }
}

async function handleIncomingSuperSyncIfNeeded(cloudSettings) {
    if (!cloudSettings || typeof cloudSettings !== "object") return false;

    const remoteForceReloadTs = Number(cloudSettings._forceReloadAt || 0);
    const localForceReloadTs = getTabHandledForceReloadTs();
    if (remoteForceReloadTs > localForceReloadTs) {
        setTabHandledForceReloadTs(remoteForceReloadTs);
        if (remoteForceReloadTs > Number(localStorage.getItem(LAST_HANDLED_SUPER_SYNC_AT_KEY) || 0)) {
            localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(remoteForceReloadTs));
        }
        AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, true);
        if (cloudSettings._settingsUpdatedAt) {
            AppState.settings._settingsUpdatedAt = Number(cloudSettings._settingsUpdatedAt);
            localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudSettings._settingsUpdatedAt));
        }
        setPendingSettingsSync(false);
        persistLocalSettingsCache();
        if (loadPendingSyncQueue().length > 0) {
            try { await flushPendingSyncQueue(true, { forceWait: true }); } catch (e) {}
            if (loadPendingSyncQueue().length > 0) {
                await new Promise(r => setTimeout(r, 400));
                try { await flushPendingSyncQueue(true, { forceWait: true }); } catch (e) {}
            }
        }
        showToast("📡 Force Refresh triggered — reloading to sync updates...");
        setTimeout(() => {
            try {
                const u = new URL(window.location.href);
                u.searchParams.set("v", String(remoteForceReloadTs));
                window.location.replace(u.toString());
            } catch (e) {
                window.location.reload();
            }
        }, 400);
        return true;
    }

    const remoteSuperTs = Number(cloudSettings._superSyncRequestedAt || 0);
    if (!remoteSuperTs) return false;
    const localHandledTs = Number(localStorage.getItem(LAST_HANDLED_SUPER_SYNC_AT_KEY) || 0);
    if (remoteSuperTs <= localHandledTs) return false;

    localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(remoteSuperTs));

    // Force-apply Superadmin's settings to this account
    AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, true);
    const cloudLogsTab = String(cloudSettings?.integrations?.logsWorksheetName || "").trim();
    if (cloudLogsTab) {
        AppState.settings.integrations.logsWorksheetName = cloudLogsTab;
    }
    const cloudUpdatedAt = Number(cloudSettings?._settingsUpdatedAt || 0);
    if (cloudUpdatedAt > 0) {
        AppState.settings._settingsUpdatedAt = cloudUpdatedAt;
        localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudUpdatedAt));
    }
    setPendingSettingsSync(false);
    persistLocalSettingsCache();

    // Flush any queued logs on this admin's local PC immediately, then pull latest logs
    if (loadPendingSyncQueue().length > 0) {
        await flushPendingSyncQueue(false, { forceWait: true });
    }
    try { await fetchFromGoogleSheets({ skipRender: false }); } catch (e) {}

    showToast("⚡ Settings & queued logs synchronized!");
    showCloudSyncSuccessBanner(
        "⚡ Sync Applied",
        "All settings and local queued logs were synchronized."
    );
    return true;
}

async function syncSharedCloudSettingsQuietly() {
    const deferRegularMerge = !!(settingsHasUnsavedChanges || hasPendingSettingsSync() || activeCloudWriteCount > 0 || (Date.now() - lastCloudWriteAt < 3500));
    const scriptUrl = getActiveSettingsAppsScriptUrl();
    const cachedGetAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY);
    const getActions = Array.from(new Set([cachedGetAct, "getSettings", "loadSettings", "readSettings", "fetchSettings"].filter(Boolean)));
    for (const act of getActions) {
        try {
            const response = await fetchWithTimeout(`${scriptUrl}?action=${encodeURIComponent(act)}&sheet=Settings&t=${Date.now()}`, {
                method: "GET"
            }, 10000);
            if (!response.ok) continue;
            const rawText = await response.text();
            let parsedJson = null;
            try { parsedJson = rawText ? JSON.parse(rawText) : null; } catch (e) { parsedJson = rawText; }
            const cloudSettings = parseCloudSettingsResponse(parsedJson);
            if (!cloudSettings) {
            window.__ltoLastCloudSettingsMeta = { ok: false, reason: "No valid settings payload returned from Apps Script (check Code.gs deployment / network)." };
        }
        if (cloudSettings) {
                localStorage.setItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY, act);
                const lastSeenCloudTs = Number(localStorage.getItem(LAST_CLOUD_SETTINGS_TS_KEY) || 0);
                const cloudUpdatedAt = Number(cloudSettings?._settingsUpdatedAt || 0);
                const prevSheet = getActiveLogsWorksheetName();
                const cloudSheetVal = String(cloudSettings?.integrations?.logsWorksheetName || "").trim();
                const hasSharedLogsTabUpdate = !!(cloudSheetVal && cloudSheetVal !== prevSheet);
                const superSyncApplied = await handleIncomingSuperSyncIfNeeded(cloudSettings);
                if (deferRegularMerge && !superSyncApplied) return false;
                const contentDiffers = computeSettingsSyncSignature(cloudSettings) !== computeSettingsSyncSignature(AppState.settings);
                if (superSyncApplied || hasSharedLogsTabUpdate || contentDiffers || (cloudUpdatedAt > 0 && cloudUpdatedAt !== lastSeenCloudTs)) {
                    if (!superSyncApplied) {
                        AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, !hasPendingSettingsSync());
                    }
                    if (cloudSheetVal) {
                        AppState.settings.integrations.logsWorksheetName = cloudSheetVal;
                    }
                    if (cloudUpdatedAt > 0) {
                        AppState.settings._settingsUpdatedAt = cloudUpdatedAt;
                        localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudUpdatedAt));
                    }
                    persistLocalSettingsCache();
                    applySystemBranding();
                    applyThemeMode(getCurrentColorMode());
                    populateDropdowns();
                    populateReportFilterDropdowns();
                    if (document.getElementById("viewSettings")?.style.display !== "none" && !settingsHasUnsavedChanges) {
                        populateEnhancedSettingsUI();
                    }
                    if (Array.isArray(AppState.settings.customAccomplishments)) {
                        loadCustomAccomplishmentsStorage();
                        if (document.getElementById('viewAccomplishment')?.style.display !== 'none' && !isAccomplishmentPreviewEditing) {
                            renderCustomAccomplishmentsManageList();
                            generateAccomplishmentReport();
                        }
                    }
                    checkIncomingNotificationsPopup();
                    renderPendingEditApprovalsPanel();
                    renderTable();
                    updateUIPrivileges();
                    const iLogs = document.getElementById("cfgIntLogsSheet");
                    if (iLogs && document.activeElement !== iLogs) {
                        iLogs.value = getActiveLogsWorksheetName();
                    }
                    const iUsers = document.getElementById("cfgIntUsersSheet");
                    if (iUsers && document.activeElement !== iUsers) {
                        iUsers.value = AppState.settings?.integrations?.usersWorksheetName || "Users";
                    }
                    return prevSheet !== getActiveLogsWorksheetName();
                }
                break;
            }
        } catch (e) {}
    }
    return false;
}

let realtimePollCycleCount = 0;
let isPollingRealtime = false;

function computeTicketsFingerprint(list) {
    if (!Array.isArray(list) || list.length === 0) return "0";
    let fp = String(list.length);
    for (let i = 0; i < list.length; i++) {
        const t = list[i];
        const peId = t.extraData && t.extraData.pendingEdit ? t.extraData.pendingEdit.id : '';
        const decId = t.extraData && t.extraData.lastEditDecision ? t.extraData.lastEditDecision.id : '';
        fp += `|${t.adminNo || ''};${t.platform || ''};${t.referralNo || ''};${t.dateReceived || ''};${t.status || ''};${t.category || ''};${t.ticketType || ''};${t.inquiryComplaint || ''};${t.complainantName || ''};${t.ticketDetails || ''};${t.responseDetails || ''};${t.actionTaken || ''};${t.remarks || ''};${t.is24Hours ? 1 : 0};${peId};${decId}`;
    }
    return fp;
}

async function pollRealtimeUpdates(forceImmediate = false) {
    if (document.hidden && !forceImmediate) return;
    if (isSavingTicket || activeCloudWriteCount > 0 || isFlushingSyncQueue || isPollingRealtime || isManualCloudSyncing) return;
    if (!forceImmediate && Date.now() - lastCloudWriteAt < 2000) return;

    const ticketModalOpen = document.getElementById('ticketModal')?.style.display === 'flex';
    const userModalOpen = document.getElementById('userModal')?.style.display === 'flex';
    const endorseModalOpen = document.getElementById('endorseModal')?.style.display === 'flex';
    const dupModalOpen = document.getElementById('duplicateWarningModal')?.style.display === 'flex';
    if (ticketModalOpen || userModalOpen || endorseModalOpen || dupModalOpen) return;

    isPollingRealtime = true;
    realtimePollCycleCount++;
    try {
        if (loadPendingSyncQueue().length > 0 && !isFlushingSyncQueue) {
            await flushPendingSyncQueue(true);
            if (loadPendingSyncQueue().length > 0) return;
        }
        const pollMutationSeq = cloudTicketMutationSeq;
        const shouldCheckSettings = true;
        const shouldCheckUsers = forceImmediate || (realtimePollCycleCount % 4 === 1);
        const logsPromise = fetchWithTimeout(`${getActiveSettingsAppsScriptUrl()}?action=getLogs&sheet=${encodeURIComponent(getActiveLogsWorksheetName())}&t=${Date.now()}`, { method: 'GET' }, 10000);
        const settingsPromise = shouldCheckSettings ? syncSharedCloudSettingsQuietly() : Promise.resolve(false);
        const usersPromise = shouldCheckUsers ? fetchUsersFromCloud().then(() => checkScheduledPortalAssignment()) : Promise.resolve();

        const [logsResp, sheetChanged] = await Promise.all([logsPromise, settingsPromise, usersPromise]);
        if (sheetChanged) {
            await fetchFromGoogleSheets();
            return;
        }
        if (!logsResp.ok) return;
        const logsResult = await logsResp.json();
        if (isSavingTicket || activeCloudWriteCount > 0 || cloudTicketMutationSeq !== pollMutationSeq) return;

        if (Array.isArray(logsResult)) {
            const validRows = logsResult.filter(item => !String(item.rowIndex || item['#'] || '').toUpperCase().startsWith('DATE:'));
            const rawCloudTickets = filterOutRecentlyDeletedTickets(validRows.map((item, idx) => normalizeTicketObject(item, idx)));
            const reconciled = reconcilePendingQueueWithCloudRows(rawCloudTickets);
            if (reconciled > 0 && loadPendingSyncQueue().length === 0) {
                showCloudSyncSuccessBanner(
                    "Cloud Sync Successful",
                    `${reconciled} ticket${reconciled > 1 ? 's' : ''} confirmed synchronized with Google Sheets.`
                );
            }
            const normalizedCloud = mergeQueuedTicketsIntoList(rawCloudTickets);

            const baseLocalTickets = (Array.isArray(AppState.tickets) ? AppState.tickets : []).filter(t => !(t && t._fromGlobalSearch));
            const currentFp = computeTicketsFingerprint(baseLocalTickets);
            const cloudFp = computeTicketsFingerprint(normalizedCloud);

            if (currentFp !== cloudFp) {
                const preservedGlobal = getActivePreservedGlobalRows();
                AppState.tickets = mergePreservedGlobalRows(normalizedCloud, preservedGlobal);
                saveStorage();
                populateDropdowns();
                checkIncomingNotificationsPopup();
                renderPendingEditApprovalsPanel();
                renderTable();
                updateKPIs();
                render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView();
                if (document.getElementById('viewReports')?.style.display !== 'none' && document.getElementById('repStartDate')?.value && document.getElementById('repEndDate')?.value) {
                    generateReport();
                }
                if (document.getElementById('viewAccomplishment')?.style.display !== 'none' && !isAccomplishmentPreviewEditing) {
                    generateAccomplishmentReport();
                }
            }
            const activeSearchQ = String(document.getElementById('searchInput')?.value || '').trim();
            if (activeSearchQ.length >= 3 && (forceImmediate || realtimePollCycleCount % 2 === 0)) {
                globalSearchMemo.delete(activeSearchQ.toLowerCase());
                runAutoGlobalSearch(activeSearchQ);
            }
            const remQueue = loadPendingSyncQueue().length;
            updateSyncStatusBadge(remQueue > 0 ? "queued" : "synced");
            if (remQueue > 0) {
                flushPendingSyncQueue(true);
            }
        }
    } catch (e) {
        console.warn("Realtime poll skipped:", e);
    } finally {
        isPollingRealtime = false;
    }
}

function applyDefaultViewScopeForUser() {
    const scopeSel = document.getElementById('superadminViewScope');
    if (!scopeSel) return;
    const prefScope = AppState.settings?.preferences?.defaultViewScope;
    if (!isSuperAdmin() && !isAdminTL()) {
        scopeSel.value = 'my';
    } else if (prefScope === 'all' || prefScope === 'my') {
        scopeSel.value = prefScope;
    }
}

function getIdleTimeoutMs() {
    const mins = parseInt(AppState.settings?.security?.idleTimeoutMinutes || 20, 10);
    const validMins = isNaN(mins) ? 20 : Math.max(5, Math.min(240, mins));
    return validMins * 60 * 1000;
}

let idleLogoutTimer = null;

function enforceActiveSessionOrRedirect() {
    try {
        const raw = sessionStorage.getItem('LTO_ACTIVE_USER');
        if (!raw) {
            window.location.replace('login.html');
            return false;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !parsed.username) {
            sessionStorage.removeItem('LTO_ACTIVE_USER');
            window.location.replace('login.html');
            return false;
        }
        currentUser = parsed;
        return true;
    } catch (e) {
        window.location.replace('login.html');
        return false;
    }
}

function resetIdleLogoutTimer() {
    if (idleLogoutTimer) clearTimeout(idleLogoutTimer);
    idleLogoutTimer = setTimeout(() => {
        persistLocalSettingsCache();
        saveOffDatesStorage(false);
        sessionStorage.clear();
        localStorage.removeItem('LTO_ACTIVE_USER');
        window.location.replace('login.html?reason=idle');
    }, getIdleTimeoutMs());
}

function setupSessionAndIdleGuards() {
    try { localStorage.removeItem('LTO_ACTIVE_USER'); } catch (e) {}

    ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'].forEach(evtName => {
        window.addEventListener(evtName, resetIdleLogoutTimer, { passive: true });
    });
    resetIdleLogoutTimer();

    window.addEventListener('keydown', (e) => {
        const isReloadKey = e.key === 'F5' || ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'r');
        if (!isReloadKey) return;
        const qCount = loadPendingSyncQueue().length;
        const hasPendingWork = settingsHasUnsavedChanges || qCount > 0 || activeCloudWriteCount > 0 || isFlushingSyncQueue || isSavingTicket;
        if (!hasPendingWork) return;
        e.preventDefault();
        persistLocalSettingsCache();
        saveOffDatesStorage(false);
        const msg = qCount > 0
            ? `There ${qCount === 1 ? 'is' : 'are'} still ${qCount} ticket(s) in the queue that have not finished syncing to Google Sheets. They will not be lost, but it is recommended to sync first before reloading. Continue refreshing anyway?`
            : `There are currently unsaved or in-progress changes. Are you sure you want to refresh the page?`;
        if (typeof showSystemConfirm === 'function') {
            showSystemConfirm("Pending Sync — Confirm Refresh", msg, () => {
                window.__ltoAllowIntentionalReload = true;
                window.location.reload();
            }, "⏳");
        }
    });

    restorePendingQueueFromIndexedDBIfNeeded();
    window.addEventListener('online', () => {
        if (loadPendingSyncQueue().length > 0 || loadPendingDeleteQueue().length > 0) {
            flushPendingSyncQueue(true);
        }
    });
    window.addEventListener('pagehide', () => {
        try {
            const q = loadPendingSyncQueue().filter(x => x && !x.isEditing && x.ticketObj);
            if (q.length > 0 && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
                const payload = {
                    action: "batchAddLogs",
                    sessionToken: getActiveSessionToken(),
                    sheet: getActiveLogsWorksheetName(),
                    autoMonthlyTabs: isAutoMonthlyTabsEnabled(),
                    requesterRole: currentUser && currentUser.role ? currentUser.role : "",
                    items: q.slice(0, 50).map(item => buildTicketPayload("addLog", item.targetRowIdx, item.ticketObj))
                };
                navigator.sendBeacon(getActiveSettingsAppsScriptUrl(), new Blob([JSON.stringify(payload)], { type: "text/plain;charset=utf-8" }));
            }
        } catch (e) {}
    });
    window.addEventListener('beforeunload', (e) => {
        persistLocalSettingsCache();
        saveOffDatesStorage(false);
        if (window.__ltoAllowIntentionalReload) return;
        if (settingsHasUnsavedChanges || loadPendingSyncQueue().length > 0 || activeCloudWriteCount > 0 || isFlushingSyncQueue || isSavingTicket) {
            e.preventDefault();
            e.returnValue = '';
        }
    });
}

let lastPortableSearchClosedAt = 0;

function toggleMobileHeaderDrawer() {
    const container = document.getElementById('headerActionsContainer');
    const btn = document.getElementById('btnMobileHeaderMenu');
    if (!container) return;
    const isHidden = container.classList.contains('hidden');
    container.classList.toggle('hidden', !isHidden);
    container.classList.toggle('flex', isHidden);
    if (btn) btn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
}

async function checkAndApplyRemoteBuildUpdate() {
    if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') return;
    if (Date.now() - lastPortableSearchClosedAt < 4000) return;
    try {
        const resp = await fetch('index.html?vcheck=' + Date.now(), { cache: 'no-store' });
        if (!resp.ok) return;
        const htmlText = await resp.text();
        const m = htmlText.match(/app\.js\?v=([A-Za-z0-9_.-]+)/);
        if (m && m[1] && m[1] !== APP_BUILD_VERSION) {
            const url = new URL(window.location.href);
            if (url.searchParams.get('v') !== m[1]) {
                url.searchParams.set('v', m[1]);
                url.searchParams.set('_r', String(Date.now()));
                window.location.replace(url.toString());
            }
        }
    } catch (e) {}
}

function setStartupSyncOverlay(visible, title = "", message = "", pct = null) {
    const overlay = document.getElementById('appStartupSyncOverlay');
    if (!overlay) return;
    const titleEl = document.getElementById('appStartupSyncTitle');
    const msgEl = document.getElementById('appStartupSyncMessage');
    const barEl = document.getElementById('appStartupSyncBar');
    const pctEl = document.getElementById('appStartupSyncPercent');
    if (title && titleEl) titleEl.textContent = title;
    if (message && msgEl) msgEl.textContent = message;
    if (pct !== null && pct !== undefined) {
        const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        if (barEl) barEl.style.width = `${clamped}%`;
        if (pctEl) pctEl.textContent = `${clamped}%`;
    }
    overlay.classList.toggle('hidden', !visible);
}

async function ensureSettingsSyncedBeforeAppLoad() {
    try { sessionStorage.removeItem('LTO_LOGIN_SETTINGS_SYNCED_AT'); } catch (e) {}

    setStartupSyncOverlay(
        true,
        "Checking Settings Sync...",
        "Verifying that your settings are synchronized with the cloud before loading the app.",
        15
    );
    try {
        const needsAuthoritativeSettingsFetch = true;
        if (hasPendingSettingsSync()) {
            if (isSuperAdmin() || isAdminTL() || canUserAccessSettings()) {
                setStartupSyncOverlay(
                    true,
                    "Syncing Settings...",
                    "Uploading pending local settings to cloud before loading the app.",
                    30
                );
                await Promise.race([
                    saveAllSettingsToCloud(true),
                    new Promise(resolve => setTimeout(resolve, 12000))
                ]);
            } else {
                setPendingSettingsSync(false);
            }
        }

        const scriptUrl = getActiveSettingsAppsScriptUrl();
        const cachedGetAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY);
        const getActions = Array.from(new Set([cachedGetAct, "getSettings", "loadSettings", "readSettings", "fetchSettings"].filter(Boolean)));
        let cloudSettings = null;

        const maxAttempts = needsAuthoritativeSettingsFetch ? 2 : 1;
        for (let attempt = 0; attempt < maxAttempts && !cloudSettings; attempt++) {
            for (const act of getActions) {
                try {
                    const response = await fetchWithTimeout(`${scriptUrl}?action=${encodeURIComponent(act)}&sheet=Settings&t=${Date.now()}`, {
                        method: "GET"
                    }, needsAuthoritativeSettingsFetch ? 15000 : 6500);
                    if (!response.ok) continue;
                    const rawText = await response.text();
                    let parsedJson = null;
                    try { parsedJson = rawText ? JSON.parse(rawText) : null; } catch (e) { parsedJson = rawText; }
                    const extracted = parseCloudSettingsResponse(parsedJson);
                    if (extracted) {
                        localStorage.setItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY, act);
                        cloudSettings = extracted;
                        break;
                    }
                } catch (e) {}
            }
        }

        if (cloudSettings) {
            const remoteSuperTs = Number(cloudSettings?._superSyncRequestedAt || 0);
            const localHandledTs = Number(localStorage.getItem(LAST_HANDLED_SUPER_SYNC_AT_KEY) || 0);
            const isSuperSyncTriggered = remoteSuperTs > localHandledTs;
            const lastSeenCloudTs = Number(localStorage.getItem(LAST_CLOUD_SETTINGS_TS_KEY) || 0);
            const cloudUpdatedAt = Number(cloudSettings?._settingsUpdatedAt || 0);
            const cloudLogsTab = String(cloudSettings?.integrations?.logsWorksheetName || "").trim();
            const localLogsTab = String(AppState.settings?.integrations?.logsWorksheetName || "").trim();
            const hasSharedLogsTabUpdate = !!(cloudLogsTab && cloudLogsTab !== localLogsTab);
            const contentDiffers = computeSettingsSyncSignature(cloudSettings) !== computeSettingsSyncSignature(AppState.settings);
            const needsSync = isSuperSyncTriggered || !hasPendingSettingsSync() || hasSharedLogsTabUpdate || contentDiffers || (cloudUpdatedAt > 0 && cloudUpdatedAt !== lastSeenCloudTs);

            window.__ltoLastCloudSettingsMeta = {
                ok: true,
                keys: Object.keys(cloudSettings || {}),
                catCount: Array.isArray(cloudSettings.categories) ? cloudSettings.categories.length : 0,
                grpCount: cloudSettings.categoryGroups ? Object.values(cloudSettings.categoryGroups).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0) : 0
            };
            if (needsSync) {
                setStartupSyncOverlay(
                    true,
                    isSuperSyncTriggered ? "Applying Super Sync..." : "Syncing Settings...",
                    isSuperSyncTriggered ? "Applying Super Admin settings and preparing queued log sync..." : "Downloading latest settings from cloud before loading the app.",
                    55
                );
                AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, isSuperSyncTriggered || !hasPendingSettingsSync());
                if (cloudLogsTab) {
                    AppState.settings.integrations.logsWorksheetName = cloudLogsTab;
                }
                if (cloudUpdatedAt > 0) {
                    AppState.settings._settingsUpdatedAt = cloudUpdatedAt;
                    localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudUpdatedAt));
                }
                if (isSuperSyncTriggered) {
                    localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(remoteSuperTs));
                    setPendingSettingsSync(false);
                }
                const remoteForceTs = Number(cloudSettings?._forceReloadAt || 0);
                if (remoteForceTs > 0) {
                    setTabHandledForceReloadTs(remoteForceTs);
                }
                persistLocalSettingsCache();
            }
        }
    } catch (e) {
        console.warn("Pre-load settings sync check failed, using cached settings:", e);
    } finally {
        ensureCategoryGroupsInitialized();
        getEndorsementFormConfig();
        persistLocalSettingsCache();
    }
}

async function initSystem() {
    if (!enforceActiveSessionOrRedirect()) return;
    setupSessionAndIdleGuards();
    if (!currentUser.adminNo) {
        currentUser.adminNo = deriveOperatorAdminNo(currentUser);
    }

    loadLocalSettingsCache();

    // Auto-migrate stale cached Apps Script URL when a new default deployment is shipped
    try {
        const lastDeployedUrl = localStorage.getItem(LAST_DEPLOYED_SCRIPT_URL_KEY);
        if (lastDeployedUrl !== APPS_SCRIPT_URL) {
            if (AppState.settings?.integrations) AppState.settings.integrations.appsScriptUrl = APPS_SCRIPT_URL;
            localStorage.setItem(LAST_DEPLOYED_SCRIPT_URL_KEY, APPS_SCRIPT_URL);
            if (localStorage.getItem(SETTINGS_STORAGE_KEY)) {
                persistLocalSettingsCache();
            }
        }
    } catch (e) {}

    // Check if settings are synced (and sync if not) BEFORE loading the app UI
    await ensureSettingsSyncedBeforeAppLoad();
    setStartupSyncOverlay(true, "Loading Workspace...", "Applying synced settings & preferences...", 80);

    applyThemeMode(getCurrentColorMode());
    applySystemBranding();
    ensureCategoryGroupsInitialized();
    loadCustomAccomplishmentsStorage();
    loadOffDatesStorage();
    loadDirectoryStorage();
    ensureDirectoryOfficialsInitialized();
    populateOfficialRoleRankDropdown("Chief");
    getEndorsementFormConfig();
    loadUsersStorage();
    checkScheduledPortalAssignment();
    updateUIPrivileges();
    applyDefaultViewScopeForUser();

    const roleBadge = document.getElementById('userRoleBadge');
    if (roleBadge) roleBadge.textContent = (currentUser.role || "ADMIN").toUpperCase();
    const opName = document.getElementById('activeOperatorName');
    if (opName) opName.textContent = currentUser.name || currentUser.username;

    setSystemDateInputValue('filterDate', getTodayISO());
    setSystemDateInputValue('customAccDateInput', getTodayISO());

    loadStorage();
    AppState.tickets = mergeQueuedTicketsIntoList(AppState.tickets);
    populateDropdowns();
    renderTable();
    loadReportConfigToUI();
    populateEnhancedSettingsUI();
    renderLogsSheetSelectorUI();

    const todayIso = getTodayISO();
    setCalcDateValue(todayIso);
    const nowDate = new Date();
    calcCurrentYear = nowDate.getFullYear();
    calcCurrentMonth = nowDate.getMonth();
    renderCalcCalendar();
    renderSavedOffDatesSummary();
    updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");

    renderDirectoryTable();
    renderTemplateEditorUI();
    renderUsersTable();
    renderSettingsTables();
    applyKpiStatsVisibility();
    updateKPIs();
    renderSnippets();
    render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView();
    setStartupSyncOverlay(true, "Sync Ready", "Workspace loaded.", 100);
    setTimeout(() => setStartupSyncOverlay(false), 120);
    updateSyncStatusBadge("syncing", "🔄 Cloud: Syncing... 0%");

    (async () => {
        const syncStartedAt = performance.now();
        try {
            let doneSteps = 0;
            const totalSteps = 4;
            const tickBgPct = () => {
                doneSteps++;
                const p = Math.min(99, Math.round((doneSteps / totalSteps) * 100));
                updateSyncStatusBadge("syncing", `🔄 Cloud: Syncing... ${p}%`);
            };
            if (loadPendingSyncQueue().length > 0) {
                await flushPendingSyncQueue(true);
            }
            tickBgPct();
            const [, logsOk] = await Promise.all([
                fetchUsersFromCloud({ skipRender: true }).finally(tickBgPct),
                fetchFromGoogleSheets({ skipRender: true }).finally(tickBgPct),
                fetchOffDatesFromCloud({ skipRender: true }).finally(tickBgPct),
                fetchDirectoryFromCloud({ skipRender: true }),
                refreshLogsSheetSelector().catch(() => {})
            ]);
            applyThemeMode(getCurrentColorMode());
    applySystemBranding();
            checkScheduledPortalAssignment();
            applyDefaultViewScopeForUser();
            loadReportConfigToUI();
            populateEnhancedSettingsUI();
            populateDropdowns();
            renderTable();
            renderDirectoryTable();
            renderTemplateEditorUI();
            renderUsersTable();
            renderSettingsTables();
            updateKPIs();
            renderSnippets();
            renderCalcCalendar();
            renderSavedOffDatesSummary();
            render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView();
            checkIncomingNotificationsPopup();
            renderNotificationBellUI();
            updateUIPrivileges();
            if (logsOk && loadPendingSyncQueue().length === 0) {
                const elapsedSec = ((performance.now() - syncStartedAt) / 1000).toFixed(1);
                showCloudSyncSuccessBanner(
                    "Cloud Sync Successful",
                    `Connected & synchronized with Google Sheets (${AppState.tickets.length} logs) in ${elapsedSec}s.`
                );
            }
        } finally {
            updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
        }
    })();

    checkAndApplyRemoteBuildUpdate();
    setInterval(checkAndApplyRemoteBuildUpdate, 45000);
    const pollMs = Math.max(4000, (parseInt(AppState.settings?.preferences?.autoRefreshSeconds || 5, 10) || 5) * 1000);
    setInterval(pollRealtimeUpdates, pollMs);
    setInterval(() => {
        if (document.hidden) syncSharedCloudSettingsQuietly().catch(() => {});
    }, 12000);
    window.addEventListener('storage', (ev) => {
        if (ev && ev.key === FORCE_RELOAD_BROADCAST_KEY && ev.newValue) {
            try {
                const payload = JSON.parse(ev.newValue);
                const ts = Number(payload?.ts || 0);
                if (ts > getTabHandledForceReloadTs()) {
                    setTabHandledForceReloadTs(ts);
                    showToast("📡 Force Refresh triggered — reloading...");
                    setTimeout(() => {
                        try {
                            const u = new URL(window.location.href);
                            u.searchParams.set("v", String(ts));
                            window.location.replace(u.toString());
                        } catch (e) { window.location.reload(); }
                    }, 400);
                }
            } catch (e) {}
        }
    });
    setInterval(() => { render24HourReminderBanner(); renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView(); }, TIMER_24H_CHECK_INTERVAL_MS);
    window.addEventListener('focus', () => {
        checkAndApplyRemoteBuildUpdate();
        realtimePollCycleCount = 0;
        pollRealtimeUpdates(true);
    });
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            realtimePollCycleCount = 0;
            pollRealtimeUpdates(true);
        }
    });
    window.addEventListener('storage', (ev) => {
        if (ev && ev.key === 'LTO_REALTIME_SYNC_PING_V1') {
            pollRealtimeUpdates(true);
        }
    });
}

async function fetchAllCloudData() {
    window.__ltoReportSummaryCache = { key: '', ts: 0, buckets: null };
    if (isManualCloudSyncing) return;
    isManualCloudSyncing = true;
    const syncStartedAt = performance.now();
    const syncBtn = document.getElementById('btnSyncNow');
    const originalBtnHtml = (syncBtn && syncBtn.innerHTML && !syncBtn.innerHTML.includes('Syncing'))
        ? syncBtn.innerHTML
        : '<span>🔄</span> <span>Sync Now</span>';
    let manualDone = 0;
    const manualTotal = 5;
    const tickManualPct = () => {
        manualDone++;
        const pct = Math.min(99, Math.round((manualDone / manualTotal) * 100));
        if (syncBtn) syncBtn.innerHTML = `<span>🔄</span> <span>Syncing ${pct}%</span>`;
        updateSyncStatusBadge("syncing", `🔄 Cloud: Syncing... ${pct}%`);
    };
    if (syncBtn) {
        syncBtn.disabled = true;
        syncBtn.innerHTML = '<span>🔄</span> <span>Syncing 0%</span>';
    }
    updateSyncStatusBadge("syncing", "🔄 Cloud: Syncing... 0%");
    try {
        if (typeof ticketCloudWriteChain !== 'undefined' && ticketCloudWriteChain && typeof ticketCloudWriteChain.then === 'function') {
            await Promise.race([
                ticketCloudWriteChain.catch(() => {}),
                new Promise(r => setTimeout(r, 8000))
            ]);
        }
        await flushPendingSyncQueue(false, { forceWait: true });
        if (hasPendingSettingsSync()) {
            await saveAllSettingsToCloud(true, { skipUiRefresh: true });
        }
        triggerGlobalQueueSyncSignal(Date.now()).catch(() => {});
        let logsOk = false;
        let bundleUsed = false;
        try {
            const targetSheet = getActiveLogsWorksheetName();
            const fetchMutationSeq = cloudTicketMutationSeq;
            const bundleResp = await fetchWithTimeout(
                `${getActiveSettingsAppsScriptUrl()}?action=getSyncBundle&sheet=${encodeURIComponent(targetSheet)}&t=${Date.now()}`,
                { method: "GET" },
                15000
            );
            if (bundleResp.ok) {
                const bundle = await bundleResp.json().catch(() => null);
                if (bundle && bundle.success && Array.isArray(bundle.logs)) {
                    bundleUsed = true;
                    if (bundle.settings && typeof bundle.settings === "object") {
                        const cloudSettings = bundle.settings;
                        const lastSeenCloudTs = Number(localStorage.getItem(LAST_CLOUD_SETTINGS_TS_KEY) || 0);
                        const cloudUpdatedAt = Number(cloudSettings._settingsUpdatedAt || 0);
                        const cloudLogsTab = String(cloudSettings?.integrations?.logsWorksheetName || "").trim();
                        const localLogsTab = String(AppState.settings?.integrations?.logsWorksheetName || "").trim();
                        const hasSharedLogsTabUpdate = !!(cloudLogsTab && cloudLogsTab !== localLogsTab);
                        const superSyncApplied = await handleIncomingSuperSyncIfNeeded(cloudSettings);
                        const contentDiffers = computeSettingsSyncSignature(cloudSettings) !== computeSettingsSyncSignature(AppState.settings);
                        if (superSyncApplied || (!hasPendingSettingsSync() && (hasSharedLogsTabUpdate || contentDiffers || (cloudUpdatedAt > 0 && cloudUpdatedAt !== lastSeenCloudTs) || true))) {
                            if (!superSyncApplied) {
                                AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, true);
                            }
                            if (cloudLogsTab) AppState.settings.integrations.logsWorksheetName = cloudLogsTab;
                            if (cloudUpdatedAt > 0) {
                                AppState.settings._settingsUpdatedAt = cloudUpdatedAt;
                                localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudUpdatedAt));
                            }
                            persistLocalSettingsCache();
                        }
                    }
                    if (Array.isArray(bundle.users) && bundle.users.length > 0) {
                        AppState.users = bundle.users.map(u => ({
                            ...u,
                            canFollowups: u.canFollowups !== false && String(u.canFollowups).toUpperCase() !== "FALSE"
                        }));
                        try { localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(AppState.users)); } catch (e) {}
                    }
                    if (Array.isArray(bundle.offDates)) {
                        AppState.offDates = bundle.offDates;
                        saveOffDatesStorage(false);
                    }
                    if (Array.isArray(bundle.directory)) {
                        AppState.directory = bundle.directory;
                        try { localStorage.setItem(DIRECTORY_STORAGE_KEY, JSON.stringify(AppState.directory)); } catch (e) {}
                    }
                    if (Array.isArray(bundle.sheets) && bundle.sheets.length > 0) {
                        availableLogSheets = bundle.sheets;
                        renderLogsSheetSelectorUI();
                    }
                    if (activeCloudWriteCount === 0 && cloudTicketMutationSeq === fetchMutationSeq) {
                        const usedSheet = bundle.sheet || targetSheet;
                        lastLoadedLogsSheetName = usedSheet;
                        const validRows = bundle.logs.filter(item => !String(item.rowIndex || item['#'] || '').toUpperCase().startsWith('DATE:'));
                        const rawCloudTickets = filterOutRecentlyDeletedTickets(validRows.map((item, idx) => normalizeTicketObject({ ...item, _sheetName: item._sheetName || usedSheet }, idx)));
                        reconcilePendingQueueWithCloudRows(rawCloudTickets);
                        const activeSearchQ = String(document.getElementById('searchInput')?.value || '').trim();
                        const preservedGlobalRows = (activeSearchQ.length >= 2 && Array.isArray(AppState.tickets))
                            ? AppState.tickets.filter(t => t && t._fromGlobalSearch)
                            : [];
                        AppState.tickets = mergePreservedGlobalRows(mergeQueuedTicketsIntoList(rawCloudTickets), preservedGlobalRows);
                        saveStorage();
                    }
                    logsOk = true;
                    manualDone = manualTotal;
                    if (syncBtn) syncBtn.innerHTML = '<span>🔄</span> <span>Syncing 100%</span>';
                    updateSyncStatusBadge("syncing", "🔄 Cloud: Syncing... 100%");
                }
            }
        } catch (e) {}

        if (!bundleUsed) {
            const [, , fallbackLogsOk] = await Promise.all([
                fetchSettingsFromCloud({ skipRender: true }).catch(() => false).finally(tickManualPct),
                fetchUsersFromCloud({ skipRender: true }).catch(() => false).finally(tickManualPct),
                fetchFromGoogleSheets({ skipRender: true }).catch(() => false).finally(tickManualPct),
                fetchOffDatesFromCloud({ skipRender: true }).catch(() => false).finally(tickManualPct),
                fetchDirectoryFromCloud({ skipRender: true }).catch(() => false).finally(tickManualPct)
            ]);
            logsOk = fallbackLogsOk;
            reconcilePendingQueueWithCloudRows(AppState.tickets);
            refreshLogsSheetSelector().catch(() => {});
        }
        applyThemeMode(getCurrentColorMode());
        applySystemBranding();
        checkScheduledPortalAssignment();
        loadReportConfigToUI();
        populateEnhancedSettingsUI();
        populateDropdowns();
        populateReportFilterDropdowns();
        renderTable();
        renderDirectoryTable();
        renderTemplateEditorUI();
        renderUsersTable();
        renderSettingsTables();
        updateKPIs();
        renderCalcCalendar();
        renderSavedOffDatesSummary();
        render24HourReminderBanner();
        renderEndorsementOverdueBanner();
        updateFollowupsBadgeAndView();
        checkIncomingNotificationsPopup();
        renderNotificationBellUI();
        updateUIPrivileges();
        isManualCloudSyncing = false;
        const hasQueued = loadPendingSyncQueue().length > 0 || hasPendingSettingsSync();
        updateSyncStatusBadge(hasQueued ? "queued" : (logsOk === false ? "error" : "synced"));
        const elapsedSec = ((performance.now() - syncStartedAt) / 1000).toFixed(1);
        if (logsOk !== false && !hasQueued) {
            showCloudSyncSuccessBanner(
                "Cloud Sync Successful",
                `All cloud settings, schedules, and logs (${AppState.tickets.length}) synchronized in ${elapsedSec}s.`
            );
            showToast("All cloud settings, schedules, and logs synchronized successfully.");
        } else if (hasQueued) {
            showToast("Some local changes are still queued for Google Sheets sync.");
        } else {
            showToast("⚠️ Cloud sync completed with warnings. Please check connection.");
        }
    } catch (err) {
        console.error("Manual Sync Now failed:", err);
        isManualCloudSyncing = false;
        updateSyncStatusBadge("error");
        showToast("⚠️ Sync failed. Please check your internet connection and try again.");
    } finally {
        isManualCloudSyncing = false;
        if (syncBtn) {
            syncBtn.disabled = false;
            syncBtn.innerHTML = originalBtnHtml;
        }
    }
}

let isSuperSyncing = false;
async function executeSuperAdminSuperSync() {
    if (!isSuperAdmin()) {
        showSystemAlert("Access Restricted", "Only Super Admin can run Super Sync.", "🔒");
        return;
    }
    if (isSuperSyncing || isManualCloudSyncing) return;

    isSuperSyncing = true;
    const btn = document.getElementById('btnSuperSync');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>⚡</span> <span>Super Syncing...</span>';
    }
    updateSyncStatusBadge("syncing", "⚡ Super Syncing...");

    try {
        const nowTs = Date.now();
        AppState.settings._superSyncRequestedAt = nowTs;
        AppState.settings._superSyncRequestedBy = currentUser.name || currentUser.username || "Super Admin";
        AppState.settings._settingsUpdatedAt = nowTs;
        localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(nowTs));
        localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(nowTs));

        // 1. Flush any queued logs on this PC first
        if (loadPendingSyncQueue().length > 0) {
            await flushPendingSyncQueue(false);
        }

        // 2. Push ALL settings, users, and off-dates sequentially so Google Apps Script never drops concurrent POSTs
        const settingsOk = await saveAllSettingsToCloud(true);
        const usersOk = await saveUsersStorage();
        await saveOffDatesStorage(true);

        // 3. Re-fetch latest cloud data and refresh UI
        await Promise.all([
            fetchUsersFromCloud({ skipRender: true }),
            fetchFromGoogleSheets({ skipRender: true }),
            fetchOffDatesFromCloud({ skipRender: true })
        ]);

        applyThemeMode(getCurrentColorMode());
        applySystemBranding();
        checkScheduledPortalAssignment();
        loadReportConfigToUI();
        populateEnhancedSettingsUI();
        populateDropdowns();
        renderTable();
        renderDirectoryTable();
        renderTemplateEditorUI();
        renderUsersTable();
        renderSettingsTables();
        updateKPIs();
        renderCalcCalendar();
        renderSavedOffDatesSummary();
        render24HourReminderBanner();
        renderEndorsementOverdueBanner();
        updateFollowupsBadgeAndView();
        checkIncomingNotificationsPopup();
        renderNotificationBellUI();
        updateUIPrivileges();

        const hasQueued = loadPendingSyncQueue().length > 0 || hasPendingSettingsSync();
        updateSyncStatusBadge(hasQueued ? "queued" : "synced");

        if (settingsOk && usersOk && !hasQueued) {
            showCloudSyncSuccessBanner(
                "⚡ Super Sync Complete",
                "All settings synced to cloud & broadcast to all admin PCs to flush queued logs."
            );
            showToast("⚡ Super Sync complete! All accounts & admin queues will sync.");
        } else {
            showToast("⚠️ Super Sync finished with warnings — check connection.");
        }
    } catch (err) {
        console.error("Super Sync failed:", err);
        updateSyncStatusBadge("error");
        showToast("⚠️ Super Sync encountered an error.");
    } finally {
        isSuperSyncing = false;
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = origHtml;
        }
    }
}


async function executeSuperAdminForceRefreshAll() {
    if (!isSuperAdmin()) {
        showSystemAlert("Access Restricted", "Only Super Admin can force refresh all online accounts.", "🔒");
        return;
    }
    if (isSuperSyncing || isManualCloudSyncing) {
        showToast("Sync is already in progress. Please wait a moment...");
        return;
    }
    isSuperSyncing = true;
    const btn = document.getElementById('btnForceRefreshAll');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>📡</span> <span>Sending 20%...</span>';
    }
    updateSyncStatusBadge("syncing", "📡 Force Refresh... 20%");
    try {
        if (typeof ticketCloudWriteChain !== 'undefined' && ticketCloudWriteChain && typeof ticketCloudWriteChain.then === 'function') {
            await Promise.race([
                ticketCloudWriteChain.catch(() => {}),
                new Promise(resolve => setTimeout(resolve, 8000))
            ]);
        }
        await flushPendingSyncQueue(false, { forceWait: true });
        if (loadPendingSyncQueue().length > 0) {
            await new Promise(r => setTimeout(r, 350));
            await flushPendingSyncQueue(false, { forceWait: true });
        }

        const nowTs = Date.now();
        triggerGlobalQueueSyncSignal(nowTs).catch(() => {});
        AppState.settings._forceReloadAt = nowTs;
        AppState.settings._forceReloadBy = currentUser.name || currentUser.username || "Super Admin";
        AppState.settings._superSyncRequestedAt = nowTs;
        AppState.settings._superSyncRequestedBy = AppState.settings._forceReloadBy;
        AppState.settings._settingsUpdatedAt = nowTs;
        try { sessionStorage.setItem(LAST_HANDLED_FORCE_RELOAD_AT_KEY, String(nowTs)); } catch (e) {}
        try { localStorage.setItem(FORCE_RELOAD_BROADCAST_KEY, JSON.stringify({ ts: nowTs, by: AppState.settings._forceReloadBy })); } catch (e) {}
        localStorage.setItem(LAST_HANDLED_SUPER_SYNC_AT_KEY, String(nowTs));
        localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(nowTs));

        if (btn) btn.innerHTML = '<span>📡</span> <span>Sending 55%...</span>';
        updateSyncStatusBadge("syncing", "📡 Force Refresh... 55%");

        let [settingsOk] = await Promise.all([
            saveAllSettingsToCloud(true),
            fetchFromGoogleSheets({ skipRender: false }).catch(() => false)
        ]);
        if (!settingsOk) {
            settingsOk = await saveAllSettingsToCloud(true);
        }

        if (btn) btn.innerHTML = '<span>📡</span> <span>Sending 85%...</span>';
        updateSyncStatusBadge("syncing", "📡 Force Refresh... 85%");
        const usersOk = true;

        if (btn) btn.innerHTML = '<span>📡</span> <span>Done 100%</span>';
        updateSyncStatusBadge(settingsOk ? "synced" : "error", settingsOk ? "✅ Cloud: Broadcast 100%" : "⚠️ Cloud: Check Sync");

        if (settingsOk) {
            showCloudSyncSuccessBanner(
                "📡 Force Refresh Broadcast Sent",
                usersOk
                    ? "All online admin accounts will automatically sync & reload within a few seconds."
                    : "Settings broadcast sent (users sync had a minor delay)."
            );
            showToast("📡 Force Refresh sent to all online accounts!");
        } else {
            showToast("⚠️ Could not broadcast Force Refresh to cloud: " + (lastSettingsSyncError || "Check connection"));
        }
    } finally {
        isSuperSyncing = false;
        setTimeout(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = origHtml;
            }
            updateSyncStatusBadge(loadPendingSyncQueue().length > 0 || hasPendingSettingsSync() ? "queued" : "synced");
        }, 1200);
    }
}

let searchDebounceTimer = null;
let globalSearchDebounceTimer = null;
let globalSearchSeq = 0;
const globalSearchMemo = new Map();

function stripGlobalSearchResultsFromTickets() {
    if (!Array.isArray(AppState.tickets)) return;
    if (AppState.tickets.some(t => t && t._fromGlobalSearch)) {
        AppState.tickets = AppState.tickets.filter(t => !(t && t._fromGlobalSearch));
    }
}

function getActivePreservedGlobalRows() {
    const activeSearchQ = String(document.getElementById('searchInput')?.value || '').trim();
    if (activeSearchQ.length < 2 || !Array.isArray(AppState.tickets)) return [];
    return AppState.tickets.filter(t => t && t._fromGlobalSearch);
}

function getTicketIdentityKeys(t) {
    if (!t || typeof t !== 'object') return [];
    const keys = [];
    if (typeof buildTicketExactSignature === 'function') {
        const sig = buildTicketExactSignature(t);
        if (sig.replace(/\|/g, '')) keys.push('SIG:' + sig);
    }
    const ref = String(t.referralNo || '').trim().toLowerCase();
    const dt = formatCleanDate(t.dateReceived);
    const comp = String(t.complainantName || '').trim().toLowerCase();
    const adm = String(t.adminNo || '').trim().toLowerCase();
    if (ref && dt) {
        keys.push(`RDC:${ref}|${dt}|${comp}|${adm}`);
    }
    if (t._sheetName && t.rowIndex) {
        keys.push(`ROW:${String(t._sheetName).trim()}|${Number(t.rowIndex)}`);
    }
    return keys;
}

function dedupeTicketList(list) {
    const out = [];
    const seen = new Set();
    (Array.isArray(list) ? list : []).forEach(t => {
        if (!t) return;
        const keys = getTicketIdentityKeys(t);
        if (keys.some(k => seen.has(k))) return;
        keys.forEach(k => seen.add(k));
        out.push(t);
    });
    return out;
}

function mergePreservedGlobalRows(nextList, preservedRows) {
    const out = dedupeTicketList(nextList);
    if (!preservedRows || !preservedRows.length) return out;
    const activeSheet = String(typeof getActiveLogsWorksheetName === 'function' ? getActiveLogsWorksheetName() : '').trim().toLowerCase();
    const baseKeys = new Set();
    out.forEach(t => getTicketIdentityKeys(t).forEach(k => baseKeys.add(k)));
    preservedRows.forEach(gr => {
        const grSheet = String(gr && gr._sheetName ? gr._sheetName : '').trim().toLowerCase();
        if (activeSheet && grSheet && grSheet === activeSheet) return;
        const gKeys = getTicketIdentityKeys(gr);
        if (!gKeys.some(k => baseKeys.has(k))) {
            out.push(gr);
            gKeys.forEach(k => baseKeys.add(k));
        }
    });
    return out;
}

function setGlobalSearchBadge(text, visible) {
    const el = document.getElementById('globalSearchBadge');
    if (!el) return;
    if (visible && text) {
        el.textContent = text;
        el.classList.remove('hidden');
    } else {
        el.classList.add('hidden');
    }
}

function debouncedRenderTable() {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    if (globalSearchDebounceTimer) clearTimeout(globalSearchDebounceTimer);

    const qTrim = String(document.getElementById('searchInput')?.value || '').trim();
    if (qTrim.length < 3) {
        globalSearchSeq++;
        stripGlobalSearchResultsFromTickets();
        setGlobalSearchBadge('', false);
    }

    searchDebounceTimer = setTimeout(() => {
        renderTable();
    }, 120);

    if (qTrim.length >= 3 && navigator.onLine !== false) {
        const memoKey = qTrim.toLowerCase();
        const cached = globalSearchMemo.get(memoKey);
        if (cached && (Date.now() - cached.ts) < 15000) {
            applyGlobalSearchResultsToTickets(cached.results, cached.truncated);
            return;
        }
        setGlobalSearchBadge('🌐 Searching all tabs...', true);
        globalSearchDebounceTimer = setTimeout(() => {
            runAutoGlobalSearch(qTrim);
        }, 280);
    }
}

function applyGlobalSearchResultsToTickets(results, truncated) {
    stripGlobalSearchResultsFromTickets();
    const existingKeys = new Set();
    AppState.tickets.forEach(t => getTicketIdentityKeys(t).forEach(k => existingKeys.add(k)));
    results.forEach((raw, idx) => {
        const norm = normalizeTicketObject(raw, idx);
        const gKeys = getTicketIdentityKeys(norm);
        if (!gKeys.some(k => existingKeys.has(k))) {
            norm._fromGlobalSearch = true;
            AppState.tickets.push(norm);
            gKeys.forEach(k => existingKeys.add(k));
        }
    });
    setGlobalSearchBadge(`🌐 All Tabs (${results.length}${truncated ? '+' : ''})`, true);
    renderTable();
}

async function runAutoGlobalSearch(qTrim) {
    const mySeq = ++globalSearchSeq;
    try {
        const resp = await fetchWithTimeout(
            `${getActiveSettingsAppsScriptUrl()}?action=searchLogs&q=${encodeURIComponent(qTrim)}&limit=80&t=${Date.now()}`,
            { method: 'GET' },
            15000
        );
        if (mySeq !== globalSearchSeq) return;
        const curQ = String(document.getElementById('searchInput')?.value || '').trim();
        if (curQ !== qTrim) return;
        if (!resp.ok) {
            setGlobalSearchBadge('', false);
            return;
        }
        const data = await resp.json();
        if (mySeq !== globalSearchSeq) return;
        if (data && data.success && Array.isArray(data.results)) {
            globalSearchMemo.set(qTrim.toLowerCase(), {
                results: data.results,
                truncated: !!data.truncated,
                ts: Date.now()
            });
            if (globalSearchMemo.size > 30) {
                const firstKey = globalSearchMemo.keys().next().value;
                globalSearchMemo.delete(firstKey);
            }
            applyGlobalSearchResultsToTickets(data.results, !!data.truncated);
        } else {
            setGlobalSearchBadge('', false);
        }
    } catch (e) {
        if (mySeq === globalSearchSeq) setGlobalSearchBadge('', false);
    }
}

function parseTimeToMinutes(timeStr) {
    const raw = String(timeStr || '').trim().toUpperCase();
    if (!raw) return null;
    const ampmMatch = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
    if (ampmMatch) {
        let h = parseInt(ampmMatch[1], 10);
        const m = parseInt(ampmMatch[2], 10);
        if (ampmMatch[3] === 'PM' && h < 12) h += 12;
        if (ampmMatch[3] === 'AM' && h === 12) h = 0;
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
        return null;
    }
    const hhmmMatch = raw.match(/^(\d{1,2}):(\d{2})$/);
    if (hhmmMatch) {
        const h = parseInt(hhmmMatch[1], 10);
        const m = parseInt(hhmmMatch[2], 10);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
    }
    return null;
}

function getEffectiveDefaultPortalForUser(userObj, nowDate = new Date()) {
    if (!userObj) return '';
    const originalDefault = String(userObj.defaultPortal || '').trim();
    const timedPortal = String(userObj.scheduledPortal || '').trim();
    const startDateStr = String(userObj.portalStartDate || '').trim();
    const endDateStr = String(userObj.portalEndDate || '').trim();
    const startMin = parseTimeToMinutes(userObj.portalStartTime);
    const endMin = parseTimeToMinutes(userObj.portalEndTime);

    if (!timedPortal) return originalDefault;

    if (startDateStr || endDateStr) {
        const sDateIso = startDateStr ? mmddyyyyToISO(startDateStr) : mmddyyyyToISO(endDateStr);
        const eDateIso = endDateStr ? mmddyyyyToISO(endDateStr) : sDateIso;
        const sMin = startMin !== null ? startMin : 0;
        const eMin = endMin !== null ? endMin : (23 * 60 + 59);
        const sH = String(Math.floor(sMin / 60)).padStart(2, '0');
        const sM = String(sMin % 60).padStart(2, '0');
        const eH = String(Math.floor(eMin / 60)).padStart(2, '0');
        const eM = String(eMin % 60).padStart(2, '0');

        const startMs = new Date(`${sDateIso}T${sH}:${sM}:00`).getTime();
        const endMs = new Date(`${eDateIso}T${eH}:${eM}:00`).getTime();
        const nowMs = nowDate.getTime();
        if (!isNaN(startMs) && !isNaN(endMs) && nowMs >= startMs && nowMs < endMs) {
            return timedPortal;
        }
        return originalDefault;
    }

    if (startMin !== null && endMin !== null) {
        const curMin = nowDate.getHours() * 60 + nowDate.getMinutes();
        const isInWindow = startMin <= endMin
            ? (curMin >= startMin && curMin < endMin)
            : (curMin >= startMin || curMin < endMin);
        if (isInWindow) {
            return timedPortal;
        }
    }
    return originalDefault;
}

function checkScheduledPortalAssignment() {
    mergePortalSchedulesIntoUsers();
    if (AppState.users && AppState.users.length > 0) {
        const found = AppState.users.find(u => u.username && currentUser.username && String(u.username).trim() === String(currentUser.username).trim());
        if (found) {
            const resolvedPass = found.pass ?? found.password ?? currentUser.pass ?? currentUser.password ?? '';
            currentUser = {
                ...currentUser,
                pass: resolvedPass !== '' ? String(resolvedPass) : '',
                defaultPortal: found.defaultPortal,
                scheduledPortal: found.scheduledPortal || '',
                portalStartDate: found.portalStartDate || '',
                portalEndDate: found.portalEndDate || '',
                portalStartTime: found.portalStartTime,
                portalEndTime: found.portalEndTime,
                name: found.name || currentUser.name,
                role: found.role || currentUser.role,
                logColor: found.logColor || currentUser.logColor,
                canReports: found.canReports !== undefined ? !!found.canReports : (found.role && found.role.toLowerCase() !== 'admin'),
                canDeleteLogs: found.canDeleteLogs !== undefined ? !!found.canDeleteLogs : (found.role && found.role.toLowerCase() !== 'admin'),
                canManageUsers: found.canManageUsers !== undefined ? !!found.canManageUsers : ((found.role || "").toLowerCase() === 'super admin'),
                canAccessSettings: found.canAccessSettings !== undefined ? !!found.canAccessSettings : ((found.role || "").toLowerCase() === 'super admin'),
                canFollowups: found.canFollowups !== undefined ? !!found.canFollowups : true
            };
        }
    }
    currentUser.adminNo = deriveOperatorAdminNo(currentUser);
    const savedLocalColor = localStorage.getItem('LTO_COLOR_' + currentUser.username);
    if (savedLocalColor) currentUser.logColor = savedLocalColor;
    if (!currentUser.logColor) currentUser.logColor = '#9a4e2a';
    sessionStorage.setItem('LTO_ACTIVE_USER', JSON.stringify(currentUser));
    updateUIPrivileges();
}

function openReportConfigModal() { if (!canUserGenerateReports()) return; loadReportConfigToUI(); document.getElementById('reportConfigModal').style.display = 'flex'; }
function closeReportConfigModal() { document.getElementById('reportConfigModal').style.display = 'none'; }
function openLogoutModal() { document.getElementById('logoutModal').style.display = 'flex'; }
function closeLogoutModal() { document.getElementById('logoutModal').style.display = 'none'; }

function toggleMyColorPicker(enable) {
    const cp = document.getElementById('myAccountLogColor');
    if (cp) { cp.disabled = !enable; cp.style.opacity = enable ? '1' : '0.5'; }
}

function togglePasswordChangeSection(enable) {
    const sec = document.getElementById('passwordChangeSection');
    if (sec) sec.style.display = enable ? 'block' : 'none';
}

function openMyAccountModal() {
    document.getElementById('myAccountUsername').value = currentUser.username || '';
    document.getElementById('myAccountName').value = currentUser.name || currentUser.username || '';
    const passToggle = document.getElementById('myAccountTogglePass');
    if(passToggle) passToggle.checked = false;
    if(document.getElementById('myAccountOldPass')) document.getElementById('myAccountOldPass').value = '';
    if(document.getElementById('myAccountNewPass')) document.getElementById('myAccountNewPass').value = '';
    if(document.getElementById('myAccountConfirmPass')) document.getElementById('myAccountConfirmPass').value = '';
    togglePasswordChangeSection(false);
    const useCustom = !!(currentUser.logColor && currentUser.logColor !== 'Default');
    document.getElementById('myAccountEnableColor').checked = useCustom;
    toggleMyColorPicker(useCustom);
    document.getElementById('myAccountLogColor').value = useCustom ? currentUser.logColor : '#9a4e2a';
    document.getElementById('myAccountModal').style.display = 'flex';
}
function closeMyAccountModal() { document.getElementById('myAccountModal').style.display = 'none'; }

async function saveMyAccountForm(e) {
    e.preventDefault();
    const saveBtn = e.target ? e.target.querySelector('button[type="submit"]') : null;
    const origBtnText = saveBtn ? saveBtn.textContent : '';
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving...'; }

    try {
        // Refresh latest users from cloud before password verification so we never overwrite newer changes
        await fetchUsersFromCloud({ skipRender: true });

        currentUser.name = document.getElementById('myAccountName').value.trim();
        const useCustom = document.getElementById('myAccountEnableColor').checked;
        currentUser.logColor = useCustom ? document.getElementById('myAccountLogColor').value : 'Default';
        localStorage.setItem('LTO_COLOR_' + currentUser.username, currentUser.logColor);

        const myUnameClean = String(currentUser.username || '').trim();
        let userIdx = AppState.users.findIndex(u => String(u.username || '').trim() === myUnameClean);
        if (userIdx === -1) {
            userIdx = AppState.users.findIndex(u => String(u.username || '').trim().toLowerCase() === myUnameClean.toLowerCase());
        }
        const storedUserRecord = userIdx !== -1 ? AppState.users[userIdx] : null;

        const isChangingPass = !!document.getElementById('myAccountTogglePass')?.checked;
        if (isChangingPass) {
            const oldPass = document.getElementById('myAccountOldPass').value;
            const newPass = document.getElementById('myAccountNewPass').value;
            const confirmPass = document.getElementById('myAccountConfirmPass').value;
            if (!oldPass) { showSystemAlert("Password Error", "Please enter your existing password.", "❌"); return; }
            if (!newPass || newPass.length < 8) { showSystemAlert("Password Error", "New password must be at least 8 characters.", "⚠️"); return; }
            if (newPass !== confirmPass) { showSystemAlert("Password Error", "New Password and Confirm Password do not match.", "❌"); return; }
            try {
                const pwResp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "changeOwnPassword",
                        sheet: "Users",
                        currentPassword: oldPass,
                        newPassword: newPass
                    })
                }, 15000);
                const pwData = pwResp.ok ? await pwResp.json() : null;
                if (!pwData || !pwData.ok) {
                    showSystemAlert("Password Error", (pwData && pwData.error) || "Could not verify your existing password.", "❌");
                    return;
                }
            } catch (pwErr) {
                showSystemAlert("Connection Error", "Could not reach server to update password. Please try again.", "⚠️");
                return;
            }
        }
        currentUser.adminNo = deriveOperatorAdminNo(currentUser);
        delete currentUser.pass;
        delete currentUser.password;

        if (userIdx !== -1) {
            AppState.users[userIdx] = {
                ...AppState.users[userIdx],
                name: currentUser.name,
                logColor: currentUser.logColor,
                adminNo: currentUser.adminNo
            };
        } else {
            AppState.users.push({ ...currentUser });
        }

        sessionStorage.setItem('LTO_ACTIVE_USER', JSON.stringify(currentUser));
        const cloudSaved = await saveUsersStorage();
        document.getElementById('activeOperatorName').textContent = currentUser.name || currentUser.username;
        renderUsersTable();
        renderTable();
        closeMyAccountModal();
        if (cloudSaved) {
            showToast(isChangingPass ? "Password changed & synced to Google Sheets!" : "Account settings updated & synced.");
            showCloudSyncSuccessBanner("Cloud Sync Successful", isChangingPass ? "Password updated and synchronized with Google Sheets." : "Account settings synchronized with Google Sheets.");
        } else {
            showToast("⚠️ Saved locally, but failed to sync account changes to Google Sheets.");
        }
    } finally {
        if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = origBtnText; }
    }
}

function getActiveSettingsAppsScriptUrl() {
    const customUrl = String(AppState.settings?.integrations?.appsScriptUrl || "").trim();
    if (customUrl && /^https?:\/\//i.test(customUrl) && !/\/macros\/library\//i.test(customUrl) && /\/exec(\?|$)/i.test(customUrl)) {
        return customUrl;
    }
    return APPS_SCRIPT_URL;
}

const ACTIVE_LOGS_SHEET_OVERRIDE_KEY = "lto_active_logs_sheet_v1";
let availableLogSheets = [];
let activeLogsSheetOverride = localStorage.getItem(ACTIVE_LOGS_SHEET_OVERRIDE_KEY) || "";

function isAutoMonthlyTabsEnabled() {
    return AppState.settings?.integrations?.autoMonthlyTabs !== false;
}

function getCurrentYYYYMM() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}

function getMonthlyTabNameFromDate(rawDate) {
    const clean = String(rawDate || "").replace(/^'+/, "").trim();
    const iso = mmddyyyyToISO(clean);
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
        return iso.slice(0, 7);
    }
    if (/^\d{4}-\d{2}/.test(clean)) {
        return clean.slice(0, 7);
    }
    return getCurrentYYYYMM();
}

function getBaseLogsWorksheetName() {
    const customSheet = String(AppState.settings?.integrations?.logsWorksheetName || "").trim();
    return customSheet || "PAT/SMT LOGS (WEBAPP)";
}

try { localStorage.removeItem(ACTIVE_LOGS_SHEET_OVERRIDE_KEY); } catch (e) {}
activeLogsSheetOverride = "";
let lastLoadedLogsSheetName = "";

function getActiveLogsWorksheetName() {
    if (activeLogsSheetOverride) return activeLogsSheetOverride;
    if (isAutoMonthlyTabsEnabled()) return getCurrentYYYYMM();
    return getBaseLogsWorksheetName();
}

function renderLogsSheetSelectorUI() {
    const sel = document.getElementById("logsSheetSelector");
    if (!sel) return;
    const currentMonth = getCurrentYYYYMM();
    const baseTab = getBaseLogsWorksheetName();
    const activeTab = getActiveLogsWorksheetName();

    const set = new Set();
    if (isAutoMonthlyTabsEnabled()) set.add(currentMonth);
    set.add(activeTab);
    if (!isAutoMonthlyTabsEnabled() || (availableLogSheets || []).length === 0) {
        set.add(baseTab);
    }
    (availableLogSheets || []).forEach(name => {
        const clean = String(name || "").trim();
        if (clean) set.add(clean);
    });

    const monthlyTabs = [];
    const otherTabs = [];
    set.forEach(name => {
        if (/^\d{4}-\d{2}$/.test(name)) monthlyTabs.push(name);
        else otherTabs.push(name);
    });
    monthlyTabs.sort((a, b) => b.localeCompare(a));
    otherTabs.sort((a, b) => a.localeCompare(b));

    const ordered = [...monthlyTabs, ...otherTabs];
    sel.innerHTML = ordered.map(name => {
        const suffix = (name === currentMonth) ? " (Current)" : (name === baseTab ? " (Legacy)" : "");
        return `<option value="${escapeHtml(name)}">${escapeHtml(name + suffix)}</option>`;
    }).join("");
    sel.value = activeTab;
}

async function refreshLogsSheetSelector() {
    renderLogsSheetSelectorUI();
    try {
        const resp = await fetchWithTimeout(`${getActiveSettingsAppsScriptUrl()}?action=listLogSheets&t=${Date.now()}`, { method: 'GET' }, 10000);
        if (!resp.ok) return;
        const data = await resp.json();
        if (data && data.success && Array.isArray(data.sheets)) {
            availableLogSheets = data.sheets.map(s => String(s || "").trim()).filter(Boolean);
            renderLogsSheetSelectorUI();
        }
    } catch (e) {}
}

async function onLogsSheetSelectChange(val) {
    if (!(isSuperAdmin() || isAdminTL())) return;
    activeLogsSheetOverride = String(val || "").trim();
    renderLogsSheetSelectorUI();
    updateSyncStatusBadge("syncing", `🔄 Loading ${getActiveLogsWorksheetName()}...`);
    await fetchFromGoogleSheets();
}

async function searchAllTabsCloud() {
    const q = String(document.getElementById('searchInput')?.value || '').trim();
    if (!q) {
        showToast("Type a ticket #, name, or keyword first before searching all tabs.", "warning");
        return;
    }
    const btn = document.getElementById('btnGlobalSearchAllTabs');
    const origText = btn ? btn.textContent : '🌐 All Tabs';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Searching...'; }
    try {
        const resp = await fetchWithTimeout(`${getActiveSettingsAppsScriptUrl()}?action=searchLogs&q=${encodeURIComponent(q)}&limit=150&t=${Date.now()}`, { method: 'GET' }, 25000);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        if (data && data.success && Array.isArray(data.results)) {
            const matchedTickets = data.results.map((item, idx) => normalizeTicketObject(item, idx));
            AppState.tickets = matchedTickets;
            logsCurrentPage = 1;
            clearDateFilter();
            renderTable();
            updateKPIs();
            showToast(`Found ${matchedTickets.length} matching log(s) across all tabs.${data.truncated ? ' (Showing first 150)' : ''}`);
        } else {
            showToast((data && data.error) || "Global search returned no results.", "warning");
        }
    } catch (e) {
        showToast("Global search failed. Make sure Code.gs v103 is deployed.", "error");
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
    }
}

async function rebuildMonthlySummariesCloud() {
    const btn = document.getElementById('btnRebuildMonthlySummaries');
    const origText = btn ? btn.textContent : '🔄 Rebuild Monthly Summaries';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Rebuilding...'; }
    try {
        const resp = await fetchWithTimeout(`${getActiveSettingsAppsScriptUrl()}?action=rebuildMonthlySummaries&t=${Date.now()}`, { method: 'GET' }, 30000);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        if (data && data.success) {
            showToast(`Rebuilt _MonthlySummary for ${data.monthsRebuilt || 0} monthly tab(s).`);
        } else {
            showToast((data && data.error) || "Failed to rebuild monthly summaries.", "error");
        }
    } catch (e) {
        showToast("Rebuild failed. Make sure Code.gs v103 is deployed.", "error");
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
    }
}

function hasPendingSettingsSync() {
    return localStorage.getItem(PENDING_SETTINGS_SYNC_KEY) === "1";
}

function setPendingSettingsSync(isPending) {
    try {
        if (isPending) {
            localStorage.setItem(PENDING_SETTINGS_SYNC_KEY, "1");
        } else {
            localStorage.removeItem(PENDING_SETTINGS_SYNC_KEY);
        }
    } catch (e) {}
}

function parseCloudSettingsResponse(rawResult) {
    if (!rawResult) return null;
    let root = rawResult;
    if (typeof root === "string") {
        try { root = JSON.parse(root); } catch (e) { return null; }
    }
    let obj = root;
    if (root && typeof root === "object") {
        if (typeof root.settings === "string") {
            try { obj = JSON.parse(root.settings); } catch (e) { return null; }
        } else if (root.settings && typeof root.settings === "object") {
            obj = { ...root.settings };
        } else if (typeof root.data === "string") {
            try { obj = JSON.parse(root.data); } catch (e) { return null; }
        } else if (root.data && typeof root.data === "object" && (root.data.platforms || root.data.categories || root.data.categoryGroups)) {
            obj = { ...root.data };
        } else {
            obj = { ...root };
        }
    }
    if (!obj || typeof obj !== "object") return null;

    // Parse any stringified JSON fields returned by Apps Script / Sheets
    ["platforms", "categoryGroups", "categories", "ticketTypes", "actionsTaken", "statuses", "endorsementForm", "reportColumns", "reportConfig", "preferences", "notifications", "security", "integrations", "userPortalSchedules"].forEach(k => {
        if (typeof obj[k] === "string" && obj[k].trim()) {
            try { obj[k] = JSON.parse(obj[k]); } catch (e) {}
        }
    });

    // Preserve top-level timestamps / super-sync markers if stored on root envelope
    if (!obj._settingsUpdatedAt && (root._settingsUpdatedAt || root.updatedAt || obj.updatedAt)) {
        obj._settingsUpdatedAt = Number(root._settingsUpdatedAt || root.updatedAt || obj.updatedAt || 0);
    }
    if (!obj._superSyncRequestedAt && root._superSyncRequestedAt) {
        obj._superSyncRequestedAt = Number(root._superSyncRequestedAt || 0);
    }
    if (!obj._superSyncRequestedBy && root._superSyncRequestedBy) {
        obj._superSyncRequestedBy = String(root._superSyncRequestedBy || "");
    }
    if (!obj._forceReloadAt && root._forceReloadAt) {
        obj._forceReloadAt = Number(root._forceReloadAt || 0);
    }
    if (!obj._forceReloadBy && root._forceReloadBy) {
        obj._forceReloadBy = String(root._forceReloadBy || "");
    }

    if (obj.categories || obj.categoryGroups || obj.platforms || obj.endorsementForm || obj.reportConfig || obj.reportColumns || obj.preferences || obj.integrations) {
        return obj;
    }
    return null;
}

function computeSettingsSyncSignature(s) {
    if (!s || typeof s !== "object") return "";
    try {
        return JSON.stringify({
            platforms: Array.isArray(s.platforms) ? s.platforms : [],
            categoryGroups: s.categoryGroups || {},
            categories: Array.isArray(s.categories) ? s.categories : [],
            ticketTypes: Array.isArray(s.ticketTypes) ? s.ticketTypes : [],
            actionsTaken: Array.isArray(s.actionsTaken) ? s.actionsTaken : [],
            statuses: Array.isArray(s.statuses) ? s.statuses : [],
            enableResponderClipboard: s.enableResponderClipboard !== false,
            enableFollowupsTab: s.enableFollowupsTab !== false,
        pauseLogsLogging: !!s.pauseLogsLogging,
            logsWorksheetName: String(s.integrations?.logsWorksheetName || "").trim(),
            yearlySpreadsheets: s.integrations?.yearlySpreadsheets || {},
            systemName: String(s.preferences?.systemName || "").trim(),
            pendingEditIds: Array.isArray(s.pendingTicketEdits) ? s.pendingTicketEdits.map(x => x && x.id).filter(Boolean) : [],
            decisionNotifIds: Array.isArray(s.editApprovalNotifications) ? s.editApprovalNotifications.map(x => x && x.id).filter(Boolean) : []
        });
    } catch (e) {
        return "";
    }
}

async function fetchSettingsFromCloud(options = {}) {
    loadLocalSettingsCache();
    const canPushGlobal = isSuperAdmin() || isAdminTL() || canUserAccessSettings();
    if (hasPendingSettingsSync()) {
        if (canPushGlobal) {
            await saveAllSettingsToCloud(true, { allowPendingEditsOnly: true });
        } else {
            setPendingSettingsSync(false);
        }
    }

    const scriptUrl = getActiveSettingsAppsScriptUrl();
    const cachedGetAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY);
    const getActions = Array.from(new Set([cachedGetAct, "getSettings", "loadSettings", "readSettings", "fetchSettings"].filter(Boolean)));
    let cloudSettings = null;

    for (const act of getActions) {
        try {
            const response = await fetchWithTimeout(`${scriptUrl}?action=${encodeURIComponent(act)}&sheet=Settings&t=${Date.now()}`, {
                method: "GET"
            }, 10000);
            if (!response.ok) continue;
            const rawText = await response.text();
            let parsedJson = null;
            try { parsedJson = rawText ? JSON.parse(rawText) : null; } catch (e) { parsedJson = rawText; }
            const extracted = parseCloudSettingsResponse(parsedJson);
            if (extracted) {
                localStorage.setItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY, act);
                cloudSettings = extracted;
                break;
            }
        } catch (e) {}
    }

    if (cloudSettings) {
        const lastSeenCloudTs = Number(localStorage.getItem(LAST_CLOUD_SETTINGS_TS_KEY) || 0);
        const cloudUpdatedAt = Number(cloudSettings?._settingsUpdatedAt || 0);
        const cloudLogsTab = String(cloudSettings?.integrations?.logsWorksheetName || "").trim();
        const localLogsTab = String(AppState.settings?.integrations?.logsWorksheetName || "").trim();
        const hasSharedLogsTabUpdate = !!(cloudLogsTab && cloudLogsTab !== localLogsTab);
        const superSyncApplied = await handleIncomingSuperSyncIfNeeded(cloudSettings);
        const contentDiffers = computeSettingsSyncSignature(cloudSettings) !== computeSettingsSyncSignature(AppState.settings);
        if (superSyncApplied || (!hasPendingSettingsSync() && (isManualCloudSyncing || hasSharedLogsTabUpdate || contentDiffers || (cloudUpdatedAt > 0 && cloudUpdatedAt !== lastSeenCloudTs)))) {
            if (!superSyncApplied) {
                AppState.settings = mergeSettingsSafely(AppState.settings, cloudSettings, true, !!isManualCloudSyncing || !hasPendingSettingsSync());
            }
            if (cloudLogsTab) {
                AppState.settings.integrations.logsWorksheetName = cloudLogsTab;
            }
            if (cloudUpdatedAt > 0) {
                AppState.settings._settingsUpdatedAt = cloudUpdatedAt;
                localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(cloudUpdatedAt));
            }
            persistLocalSettingsCache();
        }
    }

    ensureCategoryGroupsInitialized();
    getEndorsementFormConfig();
    persistLocalSettingsCache();
    mergePortalSchedulesIntoUsers();
    checkScheduledPortalAssignment();
    if (!options.skipRender) {
        applySystemBranding();
        applyThemeMode(getCurrentColorMode());
        populateDropdowns();
        populateReportFilterDropdowns();
        loadReportConfigToUI();
        renderTemplateEditorUI();
        renderUsersTable();
        checkIncomingNotificationsPopup();
        renderNotificationBellUI();
        updateUIPrivileges();
        if (document.getElementById("viewSettings")?.style.display !== "none" && !settingsHasUnsavedChanges) {
            populateEnhancedSettingsUI();
        }
    }
}

let lastSettingsSyncError = "";

function buildCloudSafeSettingsPayload(rawSettings) {
    let clone;
    try {
        clone = JSON.parse(JSON.stringify(rawSettings || {}));
    } catch (e) {
        return rawSettings;
    }
    if (Array.isArray(clone.editApprovalNotifications) && clone.editApprovalNotifications.length > 15) {
        clone.editApprovalNotifications = clone.editApprovalNotifications.slice(-15);
    }
    if (Array.isArray(clone.pendingTicketEdits) && clone.pendingTicketEdits.length > 25) {
        clone.pendingTicketEdits = clone.pendingTicketEdits.slice(-25);
    }
    if (JSON.stringify(clone).length > 180000) {
        clone.editApprovalNotifications = [];
        clone.pendingTicketEdits = [];
    }
    return clone;
}

async function sendSettingsPayloadToAppsScript(scriptUrl, actionName, settingsPayload) {
    const safePayload = buildCloudSafeSettingsPayload(settingsPayload);
    settingsPayload = safePayload;
    const bodyObj = {
        action: actionName,
        sheet: "Settings",
        settings: settingsPayload,
        updatedAt: settingsPayload._settingsUpdatedAt || Date.now()
    };

    let resp;
    try {
        resp = await fetchWithTimeout(scriptUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(bodyObj)
        }, 14000);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    } catch (firstErr) {
        resp = await fetchWithTimeout(scriptUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(bodyObj)
        }, 18000);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    }

    const rawText = await resp.text();
    let resData = {};
    try { resData = rawText ? JSON.parse(rawText) : {}; } catch (e) { resData = {}; }
    const trimmedRaw = String(rawText || "").trim();
    const looksLikeHtmlError = /^<!doctype|<html/i.test(trimmedRaw) || /Exception:|TypeError:|ReferenceError:|maximum of 50000 characters/i.test(trimmedRaw);
    const errMsg = (resData && (resData.error || (resData.success === false && (resData.message || "Save settings failed"))))
        || (looksLikeHtmlError ? trimmedRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140) : "");
    return { resData, errMsg };
}

async function saveAllSettingsToCloud(silent = false, options = {}) {
    ensureCategoryGroupsInitialized();
    getEndorsementFormConfig();
    if (Array.isArray(AppState.settings.editApprovalNotifications) && AppState.settings.editApprovalNotifications.length > 15) {
        AppState.settings.editApprovalNotifications = AppState.settings.editApprovalNotifications.slice(-15);
    }

    const canEditGlobalSettings = isSuperAdmin() || isAdminTL() || canUserAccessSettings();
    const allowPendingEditsOnly = !!(options && options.allowPendingEditsOnly);
    const localCatCount = CATEGORY_GROUPS.reduce((sum, grp) => sum + (Array.isArray(AppState.settings?.categoryGroups?.[grp]) ? AppState.settings.categoryGroups[grp].length : 0), 0);
    if ((!canEditGlobalSettings && !allowPendingEditsOnly) || (localCatCount === 0 && !(options && options.allowEmptyCategories))) {
        try {
            const scriptUrlCheck = getActiveSettingsAppsScriptUrl();
            const cachedGetAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY) || "getSettings";
            const resp = await fetchWithTimeout(`${scriptUrlCheck}?action=${encodeURIComponent(cachedGetAct)}&sheet=Settings&t=${Date.now()}`, { method: "GET" }, 8000);
            if (resp.ok) {
                const rawTxt = await resp.text();
                let parsed = null;
                try { parsed = rawTxt ? JSON.parse(rawTxt) : null; } catch (e) { parsed = rawTxt; }
                const latestCloud = parseCloudSettingsResponse(parsed);
                if (latestCloud) {
                    const myPendingEdits = Array.isArray(AppState.settings.pendingTicketEdits) ? AppState.settings.pendingTicketEdits : [];
                    const myNotifs = Array.isArray(AppState.settings.editApprovalNotifications) ? AppState.settings.editApprovalNotifications : [];
                    const myCustomAccs = Array.isArray(AppState.settings.customAccomplishments) ? [...AppState.settings.customAccomplishments] : null;
                    const mySnippets = Array.isArray(AppState.settings.responderSnippets) ? [...AppState.settings.responderSnippets] : null;
                    const reqForceAt = AppState.settings._forceReloadAt;
                    const reqForceBy = AppState.settings._forceReloadBy;
                    const reqSuperAt = AppState.settings._superSyncRequestedAt;
                    const reqSuperBy = AppState.settings._superSyncRequestedBy;
                    AppState.settings = mergeSettingsSafely(AppState.settings, latestCloud, true, true);
                    if (reqForceAt && (!AppState.settings._forceReloadAt || reqForceAt > AppState.settings._forceReloadAt)) {
                        AppState.settings._forceReloadAt = reqForceAt;
                        AppState.settings._forceReloadBy = reqForceBy;
                    }
                    if (reqSuperAt && (!AppState.settings._superSyncRequestedAt || reqSuperAt > AppState.settings._superSyncRequestedAt)) {
                        AppState.settings._superSyncRequestedAt = reqSuperAt;
                        AppState.settings._superSyncRequestedBy = reqSuperBy;
                    }
                    if (myPendingEdits.length > 0) {
                        const seenIds = new Set((AppState.settings.pendingTicketEdits || []).map(x => x && x.id).filter(Boolean));
                        myPendingEdits.forEach(x => { if (x && x.id && !seenIds.has(x.id)) AppState.settings.pendingTicketEdits.push(x); });
                    }
                    if (myNotifs.length > 0) {
                        const seenNIds = new Set((AppState.settings.editApprovalNotifications || []).map(x => x && x.id).filter(Boolean));
                        myNotifs.forEach(x => { if (x && x.id && !seenNIds.has(x.id)) AppState.settings.editApprovalNotifications.push(x); });
                    }
                    if (options && options.preserveCustomAccomplishments && Array.isArray(myCustomAccs)) {
                        const meLower = String((currentUser && currentUser.username) || '').trim().toLowerCase();
                        const otherUsersAccs = (Array.isArray(AppState.settings.customAccomplishments) ? AppState.settings.customAccomplishments : [])
                            .filter(x => x && String(x.ownerUsername || '').trim().toLowerCase() !== meLower);
                        const myOwnAccs = myCustomAccs.filter(x => x && (!meLower || !x.ownerUsername || String(x.ownerUsername || '').trim().toLowerCase() === meLower));
                        const mergedById = new Map();
                        otherUsersAccs.forEach(x => { if (x && x.id) mergedById.set(x.id, x); });
                        myOwnAccs.forEach(x => { if (x && x.id) mergedById.set(x.id, x); });
                        AppState.settings.customAccomplishments = Array.from(mergedById.values());
                    }
                    if (options && options.preserveResponderSnippets && Array.isArray(mySnippets)) {
                        AppState.settings.responderSnippets = mySnippets;
                    }
                }
            }
        } catch (e) {}
    }
    AppState.settings._settingsUpdatedAt = Date.now();
    if (canEditGlobalSettings) {
        AppState.settings._latestBuildVersion = APP_BUILD_VERSION;
    }
    persistLocalSettingsCache();
    setPendingSettingsSync(true);
    activeCloudWriteCount++;
    lastCloudWriteAt = Date.now();
    let synced = false;
    let lastErr = "";
    lastSettingsSyncError = "";
    try {
        if (!options || !options.skipUiRefresh) {
            populateDropdowns();
            renderSettingsTables();
        }

        const scriptUrl = getActiveSettingsAppsScriptUrl();
        const cachedAction = localStorage.getItem(LAST_WORKING_SAVE_SETTINGS_ACTION_KEY);
        const actionCandidates = Array.from(new Set(
            [cachedAction, "saveSettings", "updateSettings", "setSettings", "saveConfig", "writeSettings"].filter(Boolean)
        ));

        for (const act of actionCandidates) {
            try {
                const { errMsg } = await sendSettingsPayloadToAppsScript(scriptUrl, act, AppState.settings);
                if (!errMsg) {
                    synced = true;
                    localStorage.setItem(LAST_WORKING_SAVE_SETTINGS_ACTION_KEY, act);
                    setPendingSettingsSync(false);
                    break;
                }
                lastErr = errMsg;
                if (!isUnknownActionErrorMessage(errMsg)) {
                    break;
                }
            } catch (e) {
                lastErr = e && e.message ? e.message : "Network error";
            }
        }
    } catch (outerSettingsErr) {
        lastErr = outerSettingsErr && outerSettingsErr.message ? outerSettingsErr.message : "Settings save error";
    } finally {
        lastCloudWriteAt = Date.now();
        activeCloudWriteCount = Math.max(0, activeCloudWriteCount - 1);
    }

    if (synced && canEditGlobalSettings && !silent) {
        (async () => {
            try {
                const verifyAct = localStorage.getItem(LAST_WORKING_GET_SETTINGS_ACTION_KEY) || "getSettings";
                const verifyResp = await fetchWithTimeout(`${scriptUrl}?action=${encodeURIComponent(verifyAct)}&sheet=Settings&t=${Date.now()}`, { method: "GET" }, 6000);
                if (verifyResp.ok) {
                    const verifyTxt = await verifyResp.text();
                    let verifyJson = null;
                    try { verifyJson = verifyTxt ? JSON.parse(verifyTxt) : null; } catch (e) {}
                    const verifiedCloud = parseCloudSettingsResponse(verifyJson);
                    if (verifiedCloud && Array.isArray(AppState.settings.platforms) && Array.isArray(verifiedCloud.platforms)) {
                        const localPlatKeys = AppState.settings.platforms.map(p => String(typeof p === "string" ? p : p.name || "").trim().toUpperCase()).filter(Boolean);
                        const cloudPlatKeys = new Set(verifiedCloud.platforms.map(p => String(typeof p === "string" ? p : p.name || "").trim().toUpperCase()).filter(Boolean));
                        const missingInCloud = localPlatKeys.filter(k => !cloudPlatKeys.has(k));
                        if (missingInCloud.length > 0) {
                            console.warn("Cloud verification mismatch — missing platforms in cloud after save:", missingInCloud);
                            showToast("⚠️ Cloud read-back missing: " + missingInCloud.join(", ") + " — check Apps Script saveSettings.");
                        }
                    }
                }
            } catch (e) {}
        })();
    }

    if (synced) {
        if (AppState.settings._settingsUpdatedAt) {
            localStorage.setItem(LAST_CLOUD_SETTINGS_TS_KEY, String(AppState.settings._settingsUpdatedAt));
        }
        updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
        if (!silent) {
            showToast("Settings saved and synced to Google Sheets.");
            showCloudSyncSuccessBanner("Cloud Sync Successful", "Settings saved and synchronized with Google Sheets.");
        }
    } else {
        updateSyncStatusBadge("queued");
        lastSettingsSyncError = lastErr || "Connection/server error";
        console.warn("Settings cloud sync queued for retry:", lastSettingsSyncError);
        if (!silent) {
            showToast("⚠️ Saved locally only — Cloud sync failed: " + lastSettingsSyncError);
        } else if (canEditGlobalSettings) {
            const nowWarn = Date.now();
            if (!window.__lastSettingsFailToastAt || nowWarn - window.__lastSettingsFailToastAt > 10000) {
                window.__lastSettingsFailToastAt = nowWarn;
                showToast("⚠️ Cloud settings save failed (" + lastSettingsSyncError + "). Check Apps Script deployment.");
            }
        }
    }
    return synced;
}

async function fetchFromGoogleSheets(options = {}) {
    if (typeof globalSearchMemo !== 'undefined') globalSearchMemo.clear();
    const targetSheet = getActiveLogsWorksheetName();
    const fetchMutationSeq = cloudTicketMutationSeq;
    try {
        let response = await fetchWithTimeout(`${getActiveSettingsAppsScriptUrl()}?action=getLogs&sheet=${encodeURIComponent(targetSheet)}&t=${Date.now()}`, { method: 'GET' }, 14000);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        let result = await response.json();
        if (!options.ignoreMutationGuard && (activeCloudWriteCount > 0 || cloudTicketMutationSeq !== fetchMutationSeq)) {
            return false;
        }
        if (Array.isArray(result)) {
            lastLoadedLogsSheetName = targetSheet;
            const validRows = result.filter(item => !String(item.rowIndex || item['#'] || '').toUpperCase().startsWith('DATE:'));
            const rawCloudTickets = filterOutRecentlyDeletedTickets(validRows.map((item, idx) => normalizeTicketObject({ ...item, _sheetName: item._sheetName || targetSheet }, idx)));
            if (targetSheet && !availableLogSheets.includes(targetSheet)) {
                availableLogSheets.push(targetSheet);
                renderLogsSheetSelectorUI();
            }
            reconcilePendingQueueWithCloudRows(rawCloudTickets);
            const activeSearchQ = String(document.getElementById('searchInput')?.value || '').trim();
            const preservedGlobalRows = (activeSearchQ.length >= 2 && Array.isArray(AppState.tickets))
                ? AppState.tickets.filter(t => t && t._fromGlobalSearch)
                : [];
            AppState.tickets = mergePreservedGlobalRows(mergeQueuedTicketsIntoList(rawCloudTickets), preservedGlobalRows);
            saveStorage();
            if (!options.skipRender) {
                renderTable();
                updateKPIs();
                if (document.getElementById('viewReports')?.style.display !== 'none' && document.getElementById('repStartDate')?.value && document.getElementById('repEndDate')?.value) {
                    generateReport();
                }
                if (document.getElementById('viewAccomplishment')?.style.display !== 'none') {
                    generateAccomplishmentReport();
                }
            }
            if (!AppState.settings?.categories || AppState.settings.categories.length === 0) {
                syncSharedCloudSettingsQuietly().catch(() => {});
            }
            updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
            return true;
        }
    } catch(e) {
        const preservedGlobal = getActivePreservedGlobalRows();
        loadStorage();
        AppState.tickets = mergePreservedGlobalRows(mergeQueuedTicketsIntoList(AppState.tickets), preservedGlobal);
        if (!options.skipRender) {
            renderTable();
            updateKPIs();
        }
        updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "error");
    }
    return false;
}

async function fetchUsersFromCloud(options = {}) {
    try {
        const usersSheet = encodeURIComponent((AppState.settings?.integrations?.usersWorksheetName || "Users").trim() || "Users");
        let response = await fetchWithTimeout(getActiveSettingsAppsScriptUrl() + "?action=getUsers&sheet=" + usersSheet + "&t=" + Date.now(), { method: 'GET' }, 10000);
        if (!response.ok) return false;
        let result = await response.json();
        const rawList = Array.isArray(result) ? result : (result && Array.isArray(result.users) ? result.users : []);
        if (rawList.length > 0) {
            const prevUsersJson = JSON.stringify(AppState.users || []);
            AppState.users = rawList;
            mergePortalSchedulesIntoUsers();
            const nextUsersJson = JSON.stringify(AppState.users);
            const changed = prevUsersJson !== nextUsersJson;
            try { localStorage.removeItem('LTO_CPAO_USERS_2026'); } catch (e) {}
            checkScheduledPortalAssignment();
            if (changed && !options.skipRender) {
                renderUsersTable();
            }
            return true;
        }
    } catch(e) {}
    return false;
}

function normalizeTicketObject(raw, idx) {
    let extraObj = {};
    try { extraObj = typeof raw.extraData === 'string' ? JSON.parse(raw.extraData || "{}") : (raw.extraData || {}); } catch(e){}
    let cleanDate = formatCleanDate(raw.dateReceived || raw['DATE RECEIVED'] || '');
    const refNo = String(raw.referralNo || raw['REFERRAL / TICKET NUMBER'] || raw['REFERRAL / TICKET NO.'] || '').trim();
    const normStatus = String(raw.status || raw['STATUS'] || 'Closed').trim();
    const isClosed = normStatus.toLowerCase() === 'closed';
    const active24h = !isClosed && !!(raw.is24Hours || extraObj.is24Hours);

    return {
        rowIndex: raw.rowIndex || raw['#'] || (idx + 2),
        _sheetName: String(raw._sheetName || raw.sheetName || '').trim(),
        adminNo: String(raw.adminNo || raw['ADMIN NO.'] || '').trim(),
        platform: String(raw.platform || raw['PLATFORM'] || 'FACEBOOK').trim(),
        referralNo: refNo,
        dateReceived: cleanDate,
        category: String(raw.category || raw['CATEGORY'] || '').trim(),
        ticketType: String(raw.ticketType || raw['TYPE OF TICKET'] || '').trim(),
        inquiryComplaint: String(raw.inquiryComplaint || raw['INQUIRY / COMPLAINT'] || '').trim(),
        complainantName: String(raw.complainantName || raw['NAME OF COMPLAINANT'] || '').trim(),
        ticketDetails: String(raw.ticketDetails || raw['DETAILS OF TICKET'] || '').trim(),
        responseDetails: String(raw.responseDetails || raw['DETAILS OF RESPONSE'] || '').trim(),
        actionTaken: String(raw.actionTaken || raw['ACTION TAKEN'] || '').trim(),
        status: normStatus,
        remarks: String(raw.remarks || raw['REMARKS'] || '').trim(),
        is24Hours: active24h,
        extraData: {
            ...extraObj,
            is24Hours: active24h,
            timer24hStartedAt: extraObj.timer24hStartedAt || null,
            timer24hDueAt: extraObj.timer24hDueAt || null,
            timer24hRemindedAt: extraObj.timer24hRemindedAt || null
        }
    };
}

const IDB_DB_NAME = 'LTO_CPAO_IDB_2026';
const IDB_STORE_NAME = 'cache';
const IDB_TICKETS_KEY = 'tickets';

function openTicketsIDB() {
    return new Promise((resolve) => {
        if (typeof indexedDB === 'undefined') { resolve(null); return; }
        try {
            const req = indexedDB.open(IDB_DB_NAME, 1);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
                    db.createObjectStore(IDB_STORE_NAME);
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

async function saveTicketsToIndexedDB(tickets) {
    const db = await openTicketsIDB();
    if (!db) return false;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
            tx.objectStore(IDB_STORE_NAME).put(tickets, IDB_TICKETS_KEY);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

async function loadTicketsFromIndexedDB() {
    const db = await openTicketsIDB();
    if (!db) return null;
    return new Promise((resolve) => {
        try {
            const tx = db.transaction(IDB_STORE_NAME, 'readonly');
            const req = tx.objectStore(IDB_STORE_NAME).get(IDB_TICKETS_KEY);
            req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : null);
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

function loadStorage() {
    try {
        const saved = localStorage.getItem('LTO_CPAO_TICKETS_2026');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) AppState.tickets = parsed;
        }
    } catch (e) {}
    if (!AppState.tickets || AppState.tickets.length === 0) {
        loadTicketsFromIndexedDB().then(idbTickets => {
            if (Array.isArray(idbTickets) && idbTickets.length > 0 && (!AppState.tickets || AppState.tickets.length === 0)) {
                AppState.tickets = idbTickets;
                renderTable();
                updateKPIs();
            }
        });
    }
}

function saveStorage() {
    const cacheList = (Array.isArray(AppState.tickets) ? AppState.tickets : []).filter(t => !(t && t._fromGlobalSearch));
    saveTicketsToIndexedDB(cacheList);
    try {
        if (cacheList.length <= 3500) {
            localStorage.setItem('LTO_CPAO_TICKETS_2026', JSON.stringify(cacheList));
        } else {
            localStorage.removeItem('LTO_CPAO_TICKETS_2026');
        }
    } catch (e) {
        try { localStorage.removeItem('LTO_CPAO_TICKETS_2026'); } catch (err) {}
    }
    updateKPIs();
}

function loadDirectoryStorage() {
    const saved = localStorage.getItem('LTO_CPAO_DIRECTORY_2026');
    if (saved !== null) {
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) AppState.directory = parsed;
        } catch(e){}
    }
    ensureDirectoryOfficialsInitialized();
    if (selectedDirectoryIndex >= AppState.directory.length) {
        selectedDirectoryIndex = Math.max(0, AppState.directory.length - 1);
    }
    if (activeOfficialsRegionIndex >= AppState.directory.length) {
        activeOfficialsRegionIndex = Math.max(0, AppState.directory.length - 1);
    }
}

async function saveDirectoryToCloud() {
    try {
        const resp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
                action: "saveDirectory",
                sheet: "Directory",
                directory: AppState.directory
            })
        }, 12000);
        if (resp.ok) {
            const res = await resp.json().catch(() => ({}));
            return !!(res && res.success !== false);
        }
    } catch (e) {
        console.warn("Directory cloud save failed:", e);
    }
    return false;
}

async function fetchDirectoryFromCloud(options = {}) {
    try {
        const resp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl() + "?action=getDirectory&sheet=Directory&t=" + Date.now(), { method: 'GET' }, 12000);
        if (!resp.ok) return false;
        const result = await resp.json();
        if (Array.isArray(result) && result.length > 0) {
            AppState.directory = result;
            ensureDirectoryOfficialsInitialized();
            try {
                localStorage.setItem('LTO_CPAO_DIRECTORY_2026', JSON.stringify(AppState.directory));
            } catch (e) {}
            if (!options.skipRender) {
                renderDirectoryTable();
            }
            return true;
        }
        // If Cloud Directory is empty but this browser has a locally saved Directory, push it to Cloud
        if (Array.isArray(result) && result.length === 0 && localStorage.getItem('LTO_CPAO_DIRECTORY_2026') && Array.isArray(AppState.directory) && AppState.directory.length > 0) {
            await saveDirectoryToCloud();
        }
    } catch (e) {
        console.warn("Directory cloud fetch failed:", e);
    }
    return false;
}

function saveDirectoryStorage(syncCloud = true) {
    ensureDirectoryOfficialsInitialized();
    try {
        localStorage.setItem('LTO_CPAO_DIRECTORY_2026', JSON.stringify(AppState.directory));
    } catch (e) {}
    if (syncCloud) {
        saveDirectoryToCloud().then((ok) => {
            if (!ok) showToast("⚠️ Directory saved locally only — check Apps Script deployment.");
        });
    }
}


function mergePortalSchedulesIntoUsers() {
    const schedules = AppState.settings && AppState.settings.userPortalSchedules && typeof AppState.settings.userPortalSchedules === 'object'
        ? AppState.settings.userPortalSchedules
        : {};
    if (!Array.isArray(AppState.users)) return;
    AppState.users = AppState.users.map(u => {
        const uname = String(u && u.username || '').trim();
        const sched = uname && schedules[uname] ? schedules[uname] : null;
        if (!sched) return u;
        return {
            ...u,
            defaultPortal: sched.defaultPortal || u.defaultPortal || '',
            scheduledPortal: sched.scheduledPortal !== undefined ? sched.scheduledPortal : (u.scheduledPortal || ''),
            portalStartDate: sched.portalStartDate !== undefined ? sched.portalStartDate : (u.portalStartDate || ''),
            portalEndDate: sched.portalEndDate !== undefined ? sched.portalEndDate : (u.portalEndDate || ''),
            portalStartTime: sched.portalStartTime !== undefined ? sched.portalStartTime : (u.portalStartTime || ''),
            portalEndTime: sched.portalEndTime !== undefined ? sched.portalEndTime : (u.portalEndTime || '')
        };
    });
}

function loadUsersStorage() {
    try { localStorage.removeItem('LTO_CPAO_USERS_2026'); } catch (e) {}
    mergePortalSchedulesIntoUsers();
}

async function saveUsersStorage() {
    try { localStorage.removeItem('LTO_CPAO_USERS_2026'); } catch (e) {}
    const usersSheet = (AppState.settings?.integrations?.usersWorksheetName || "Users").trim() || "Users";
    activeCloudWriteCount++;
    lastCloudWriteAt = Date.now();
    try {
        const resp = await fetchWithRetry(getActiveSettingsAppsScriptUrl(), {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "saveUsers", sheet: usersSheet, users: AppState.users }),
            timeoutMs: 20000
        }, 2);
        const rawText = await resp.text();
        let resData = {};
        try { resData = rawText ? JSON.parse(rawText) : {}; } catch (e) {}
        if (resData && (resData.error || resData.success === false)) {
            console.warn("saveUsersStorage backend error:", resData.error || resData.message);
            return false;
        }
        return true;
    } catch(e) {
        console.warn("saveUsersStorage failed:", e);
        return false;
    } finally {
        lastCloudWriteAt = Date.now();
        activeCloudWriteCount = Math.max(0, activeCloudWriteCount - 1);
    }
}

function populateDropdowns() {
    ensureCategoryGroupsInitialized();
    populateOfficialRoleRankDropdown(document.getElementById("offRoleRank")?.value || "Chief");
    const platFilters = document.getElementById('filterPlatform');
    const formPlat = document.getElementById('formPlatform');
    const userPortal = document.getElementById('formUserDefaultPortal');
    const userSchedPortal = document.getElementById('formUserScheduledPortal');

    let curPlat = platFilters ? platFilters.value : "";
    let curFormPlat = formPlat ? formPlat.value : "";
    let curUserPortal = userPortal ? userPortal.value : "";
    let curUserSchedPortal = userSchedPortal ? userSchedPortal.value : "";

    if(platFilters) platFilters.innerHTML = '<option value="">All Platforms</option>';
    if(formPlat) formPlat.innerHTML = '';
    if(userPortal) userPortal.innerHTML = '<option value="">None / Any</option>';
    if(userSchedPortal) userSchedPortal.innerHTML = '<option value="">None (No Timed Override)</option>';

    const allDropdownPlatforms = [];
    const seenDropdownPlat = new Set();
    (AppState.settings.platforms || []).forEach(p => {
        const name = String(typeof p === 'string' ? p : p.name || '').trim();
        if (name && isValidPortalColumnName(name) && !seenDropdownPlat.has(name.toUpperCase())) {
            seenDropdownPlat.add(name.toUpperCase());
            allDropdownPlatforms.push(name);
        }
    });
    allDropdownPlatforms.forEach(name => {
        if(platFilters) platFilters.innerHTML += `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
        if(formPlat) formPlat.innerHTML += `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
        if(userPortal) userPortal.innerHTML += `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
        if(userSchedPortal) userSchedPortal.innerHTML += `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
    });

    if(platFilters) platFilters.value = curPlat;
    if(formPlat && curFormPlat) formPlat.value = curFormPlat;
    if(userPortal && curUserPortal) userPortal.value = curUserPortal;
    if(userSchedPortal && curUserSchedPortal) userSchedPortal.value = curUserSchedPortal;

    const typeSel = document.getElementById('formTicketType');
    if(typeSel) {
        let cur = typeSel.value;
        typeSel.innerHTML = '';
        (AppState.settings.ticketTypes || []).forEach(t => { typeSel.innerHTML += `<option value="${t}">${t}</option>`; });
        if(cur) typeSel.value = cur;
    }

    const actSel = document.getElementById('formActionTaken');
    const filterAct = document.getElementById('filterActionTaken');
    const allActionsList = [];
    const seenActions = new Set();
    (AppState.settings.actionsTaken || []).forEach(a => {
        const clean = String(a || '').trim();
        if (clean && !seenActions.has(clean.toLowerCase())) {
            seenActions.add(clean.toLowerCase());
            allActionsList.push(clean);
        }
    });
    (AppState.tickets || []).forEach(t => {
        const clean = String(t.actionTaken || '').trim();
        if (clean && !seenActions.has(clean.toLowerCase())) {
            seenActions.add(clean.toLowerCase());
            allActionsList.push(clean);
        }
    });
    if(actSel) {
        let cur = actSel.value;
        actSel.innerHTML = '';
        (AppState.settings.actionsTaken || []).forEach(a => { actSel.innerHTML += `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`; });
        if(cur) {
            actSel.value = cur;
        } else {
            const answeredOpt = Array.from(actSel.options).find(o => o.value.trim().toLowerCase() === 'answered');
            if (answeredOpt) actSel.value = answeredOpt.value;
        }
    }
    if(filterAct) {
        let curFilterAct = filterAct.value;
        filterAct.innerHTML = '<option value="">All Actions Taken</option>';
        allActionsList.forEach(a => { filterAct.innerHTML += `<option value="${escapeHtml(a)}">${escapeHtml(a)}</option>`; });
        if(curFilterAct) filterAct.value = curFilterAct;
    }

    const statSel = document.getElementById('formStatus');
    const filterStat = document.getElementById('filterStatus');
    if(statSel) {
        let cur = statSel.value;
        statSel.innerHTML = '';
        (AppState.settings.statuses || []).forEach(s => { statSel.innerHTML += `<option value="${s}">${s}</option>`; });
        if(cur) {
            statSel.value = cur;
        } else if (Array.from(statSel.options).some(o => o.value.toLowerCase() === 'closed')) {
            statSel.value = Array.from(statSel.options).find(o => o.value.toLowerCase() === 'closed').value;
        }
    }
    if(filterStat) {
        let cur = filterStat.value;
        const allStatusesList = [];
        const seenStatuses = new Set();
        (AppState.settings.statuses || []).forEach(s => {
            const clean = String(s || '').replace(/\s+/g, ' ').trim();
            if (clean && !seenStatuses.has(clean.toLowerCase())) {
                seenStatuses.add(clean.toLowerCase());
                allStatusesList.push(clean);
            }
        });
        (AppState.tickets || []).forEach(t => {
            const clean = String(t.status || '').replace(/\s+/g, ' ').trim();
            if (clean && !seenStatuses.has(clean.toLowerCase())) {
                seenStatuses.add(clean.toLowerCase());
                allStatusesList.push(clean);
            }
        });
        filterStat.innerHTML = '<option value="">All Statuses</option>';
        allStatusesList.forEach(s => { filterStat.innerHTML += `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`; });
        if(cur) filterStat.value = cur;
    }

    const filterCat = document.getElementById('filterCategory');
    if (filterCat) {
        const curFilterCat = filterCat.value;
        const allCategoriesList = [];
        const seenCategories = new Set();
        ensureCategoryGroupsInitialized();
        (CATEGORY_GROUPS || []).forEach(grp => {
            (AppState.settings.categoryGroups?.[grp] || []).forEach(c => {
                const clean = String(c || '').trim();
                if (clean && !seenCategories.has(clean.toLowerCase())) {
                    seenCategories.add(clean.toLowerCase());
                    allCategoriesList.push(clean);
                }
            });
        });
        (AppState.settings.categories || []).forEach(c => {
            const clean = String(c || '').trim();
            if (clean && !seenCategories.has(clean.toLowerCase())) {
                seenCategories.add(clean.toLowerCase());
                allCategoriesList.push(clean);
            }
        });
        (AppState.tickets || []).forEach(t => {
            const clean = String(t.category || '').trim();
            if (clean && !seenCategories.has(clean.toLowerCase())) {
                seenCategories.add(clean.toLowerCase());
                allCategoriesList.push(clean);
            }
        });
        allCategoriesList.sort((a, b) => a.localeCompare(b));
        filterCat.innerHTML = '<option value="">All Categories</option>';
        allCategoriesList.forEach(c => {
            filterCat.innerHTML += `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`;
        });
        if (curFilterCat) filterCat.value = curFilterCat;
    }

    renderSettingsTables();
    renderModalCustomFields();
    renderTableHeadersAndColumns();
}

function filterCategoryDropdown(query) {
    ensureCategoryGroupsInitialized();
    const listEl = document.getElementById('categoryDropdownList');
    if (!listEl) return;
    const q = (query || "").toLowerCase().trim();

    let html = "";
    CATEGORY_GROUPS.forEach(grp => {
        const items = (AppState.settings.categoryGroups[grp] || []).filter(c =>
            !q || c.toLowerCase().includes(q) || grp.toLowerCase().includes(q)
        );
        if (items.length > 0) {
            html += `<div class="px-2 py-1 text-[10px] font-extrabold uppercase bg-slate-950 text-amber-400 border-b border-slate-800 sticky top-0">${escapeHtml(grp)}</div>`;
            html += items.map(c => `
                <div data-cat-value="${escapeHtml(c)}" class="cat-dropdown-item px-3 py-1.5 text-xs text-white hover:bg-slate-800 cursor-pointer font-semibold border-b border-slate-800/40">
                    ${escapeHtml(c)}
                </div>
            `).join('');
        }
    });

    const totalConfiguredCats = CATEGORY_GROUPS.reduce((sum, grp) => sum + (AppState.settings.categoryGroups[grp]?.length || 0), 0);
    if (totalConfiguredCats === 0) {
        const lastAttemptMs = Number(window.__ltoLastMissingCatSyncAt || 0);
        if (navigator.onLine !== false && !window.__ltoFetchingMissingCats && (Date.now() - lastAttemptMs > 15000)) {
            window.__ltoFetchingMissingCats = true;
            window.__ltoLastMissingCatSyncAt = Date.now();
            syncSharedCloudSettingsQuietly().finally(() => {
                window.__ltoFetchingMissingCats = false;
                const afterCount = CATEGORY_GROUPS.reduce((sum, grp) => sum + (AppState.settings.categoryGroups[grp]?.length || 0), 0);
                if (afterCount === 0) {
                    console.warn("Cloud Settings returned 0 configured categories. Open Super Admin -> Settings and click Save All Settings to populate the Settings sheet.");
                }
                if (!listEl.classList.contains('hidden')) {
                    filterCategoryDropdown(document.getElementById('formCategorySearch')?.value || '');
                }
            });
        }
        if (window.__ltoFetchingMissingCats) {
            html += `<div class="px-3 py-1.5 text-[11px] text-amber-300 italic bg-slate-900/70 border-b border-slate-800">Syncing categories from Superadmin Settings...</div>`;
        } else if (lastAttemptMs > 0) {
            const meta = window.__ltoLastCloudSettingsMeta;
            const diagText = meta && !meta.ok
                ? `Cloud Settings unreachable (${escapeHtml(meta.reason || 'timeout')}).`
                : `No categories found in Cloud Settings yet (Super Admin must click Save All Settings).`;
            html += `<div class="px-3 py-1.5 text-[11px] text-amber-300/90 italic bg-slate-900/70 border-b border-slate-800">${diagText}</div>`;
        }
        const ticketCats = Array.from(new Set(
            (AppState.tickets || [])
                .map(t => String(t?.category || '').trim())
                .filter(c => c && !isTicketNumberOrId(c) && (!q || c.toLowerCase().includes(q)))
        )).sort((a, b) => a.localeCompare(b));
        if (ticketCats.length > 0) {
            html += `<div class="px-2 py-1 text-[10px] font-extrabold uppercase bg-slate-950 text-sky-400 border-b border-slate-800 sticky top-0">Categories (From Loaded Logs)</div>`;
            html += ticketCats.map(c => `
                <div data-cat-value="${escapeHtml(c)}" class="cat-dropdown-item px-3 py-1.5 text-xs text-white hover:bg-slate-800 cursor-pointer font-semibold border-b border-slate-800/40">
                    ${escapeHtml(c)}
                </div>
            `).join('');
        }
    }

    if (!html) {
        listEl.innerHTML = `<div class="p-2 text-xs text-slate-400 italic">No matching category configured in Superadmin Settings.</div>`;
    } else {
        listEl.innerHTML = html;
    }
    listEl.classList.remove('hidden');
}

function showCategoryDropdown() {
    filterCategoryDropdown(document.getElementById('formCategorySearch')?.value || '');
}

function selectCategoryOption(val) {
    const searchEl = document.getElementById('formCategorySearch');
    if (searchEl) searchEl.value = val;
    const listEl = document.getElementById('categoryDropdownList');
    if (listEl) listEl.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    const catOptionEl = e.target.closest && e.target.closest('.cat-dropdown-item');
    if (catOptionEl) {
        selectCategoryOption(catOptionEl.getAttribute('data-cat-value') || '');
        return;
    }
    const catInput = document.getElementById('formCategorySearch');
    const catList = document.getElementById('categoryDropdownList');
    if (catInput && catList && !catInput.contains(e.target) && !catList.contains(e.target)) {
        catList.classList.add('hidden');
    }
});

/* ============================================================================
   REPORT SIGNATORY BLOCK OPTIONS (SUPERADMIN SETTINGS)
   ============================================================================ */

function ensureReportSignatoriesConfigured() {
    if (!Array.isArray(AppState.settings.reportSignatories) || AppState.settings.reportSignatories.length === 0) {
        const cfg = AppState.settings.reportConfig || {};
        AppState.settings.reportSignatories = [
            {
                id: "SIG_1",
                blockLabel: "Prepared By",
                name: String(currentUser.name || REPORT_SIGNATORIES[0].name).toUpperCase(),
                designation: REPORT_SIGNATORIES[0].designation
            },
            {
                id: "SIG_2",
                blockLabel: "Reviewed By",
                name: REPORT_SIGNATORIES[2].name,
                designation: REPORT_SIGNATORIES[2].designation
            },
            {
                id: "SIG_3",
                blockLabel: "Approved By",
                name: cfg.notedName || "MARY MAY M. JACOB",
                designation: cfg.notedDesig || "Head, LTO COMMS/CPAO"
            }
        ];
    }
    return AppState.settings.reportSignatories;
}

function renderReportSignatoriesTable() {
    const tbody = document.getElementById("tableReportSignatoriesBody");
    if (!tbody) return;
    const list = ensureReportSignatoriesConfigured();

    tbody.innerHTML = list.map((sig, idx) => `
        <tr class="hover:bg-slate-800/40 transition">
            <td><span class="chip-pill">${escapeHtml(sig.blockLabel || "Signatory")}</span></td>
            <td class="font-bold text-white uppercase">${escapeHtml(sig.name || "")}</td>
            <td class="text-sky-300">${escapeHtml(sig.designation || "")}</td>
            <td class="text-center space-x-1 whitespace-nowrap">
                <button type="button" onclick="moveReportSignatory(${idx}, -1)" ${idx === 0 ? "disabled" : ""} class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 rounded text-[10px] font-bold cursor-pointer">▲</button>
                <button type="button" onclick="moveReportSignatory(${idx}, 1)" ${idx === list.length - 1 ? "disabled" : ""} class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 rounded text-[10px] font-bold cursor-pointer">▼</button>
            </td>
            <td class="text-center space-x-1 whitespace-nowrap">
                <button type="button" onclick="openSignatoryModal(${idx})" class="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold cursor-pointer">✏️ Edit</button>
                <button type="button" onclick="deleteReportSignatory(${idx})" class="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold cursor-pointer">🗑️</button>
            </td>
        </tr>
    `).join("");
}

function openSignatoryModal(index = null) {
    const modal = document.getElementById("signatoryModal");
    if (!modal) return;
    const list = ensureReportSignatoriesConfigured();

    if (index !== null && index !== undefined && list[index]) {
        const s = list[index];
        document.getElementById("editSignatoryIndex").value = String(index);
        document.getElementById("signatoryModalTitle").textContent = "Edit Report Signatory";
        document.getElementById("sigBlockLabelInput").value = s.blockLabel || "Approved By";
        document.getElementById("sigFullNameInput").value = s.name || "";
        document.getElementById("sigDesignationInput").value = s.designation || "";
    } else {
        document.getElementById("editSignatoryIndex").value = "";
        document.getElementById("signatoryModalTitle").textContent = "Add Report Signatory";
        document.getElementById("sigBlockLabelInput").value = "Noted By";
        document.getElementById("sigFullNameInput").value = "";
        document.getElementById("sigDesignationInput").value = "";
    }
    modal.style.display = "flex";
}

function closeSignatoryModal() {
    const modal = document.getElementById("signatoryModal");
    if (modal) modal.style.display = "none";
}

async function saveSignatoryForm(e) {
    e.preventDefault();
    const list = ensureReportSignatoriesConfigured();
    const idxStr = document.getElementById("editSignatoryIndex")?.value ?? "";
    const blockLabel = (document.getElementById("sigBlockLabelInput")?.value || "Signatory").trim();
    const name = (document.getElementById("sigFullNameInput")?.value || "").trim().toUpperCase();
    const designation = (document.getElementById("sigDesignationInput")?.value || "").trim();
    if (!name || !designation) return;

    const item = {
        id: idxStr !== "" && list[parseInt(idxStr, 10)] ? list[parseInt(idxStr, 10)].id : ("SIG_" + Date.now()),
        blockLabel,
        name,
        designation
    };

    if (idxStr !== "" && list[parseInt(idxStr, 10)]) {
        list[parseInt(idxStr, 10)] = item;
    } else {
        list.push(item);
    }

    syncApprovedByFromSignatories(list);
    persistLocalSettingsCache();
    renderReportSignatoriesTable();
    closeSignatoryModal();
    await saveAllSettingsToCloud(true);
    if (document.getElementById("viewReports")?.style.display !== "none") {
        generateReport();
    }
    showToast("Report signatory saved.");
}

async function moveReportSignatory(index, delta) {
    const list = ensureReportSignatoriesConfigured();
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const temp = list[index];
    list[index] = list[target];
    list[target] = temp;
    syncApprovedByFromSignatories(list);
    persistLocalSettingsCache();
    renderReportSignatoriesTable();
    await saveAllSettingsToCloud(true);
    if (document.getElementById("viewReports")?.style.display !== "none") {
        generateReport();
    }
}

async function deleteReportSignatory(index) {
    const list = ensureReportSignatoriesConfigured();
    if (list.length <= 1) {
        showSystemAlert("At Least One Signatory Required", "Keep at least one signatory in the report signatory block.", "⚠️");
        return;
    }
    showSystemConfirm("Remove Signatory", "Remove this signatory from the report signatory block?", async () => {
        list.splice(index, 1);
        syncApprovedByFromSignatories(list);
        persistLocalSettingsCache();
        renderReportSignatoriesTable();
        await saveAllSettingsToCloud(true);
        if (document.getElementById("viewReports")?.style.display !== "none") {
            generateReport();
        }
        showToast("Signatory removed.");
    });
}

function syncApprovedByFromSignatories(list) {
    if (!Array.isArray(list) || list.length === 0) return;
    const lastSig = list[list.length - 1];
    if (!AppState.settings.reportConfig) AppState.settings.reportConfig = {};
    AppState.settings.reportConfig.notedName = lastSig.name;
    AppState.settings.reportConfig.notedDesig = lastSig.designation;
}

function renderSettingsTables() {
    ensureCategoryGroupsInitialized();
    renderReportSignatoriesTable();

    const qPlat = (document.getElementById('searchSettingsPlatforms')?.value || '').toLowerCase().trim();
    const qCat = (document.getElementById('searchSettingsCategories')?.value || '').toLowerCase().trim();
    const qType = (document.getElementById('searchSettingsTicketTypes')?.value || '').toLowerCase().trim();
    const qAct = (document.getElementById('searchSettingsActionsTaken')?.value || '').toLowerCase().trim();

    const platBody = document.getElementById('tablePlatformsBody');
    if (platBody) {
        platBody.innerHTML = '';
        let platMatches = 0;
        AppState.settings.platforms.forEach((p, idx) => {
            const name = typeof p === 'string' ? p : p.name;
            const autoGen = typeof p === 'string' ? false : !!p.autoGen;
            const prefix = typeof p === 'string' ? 'CPAO' : (p.prefix || 'CPAO');
            if (qPlat && !String(name).toLowerCase().includes(qPlat) && !String(prefix).toLowerCase().includes(qPlat)) return;
            platMatches++;
            platBody.innerHTML += `
                <tr>
                    <td class="font-bold text-white">${escapeHtml(name)}</td>
                    <td class="font-mono text-amber-400">${escapeHtml(prefix)}</td>
                    <td class="text-center"><button type="button" onclick="togglePlatformAutoGen(${idx})" title="Click to toggle Auto-Generate Ticket Number" class="px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition ${autoGen ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-900' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'}">${autoGen ? 'YES' : 'NO'}</button></td>
                    <td class="text-center space-x-1">
                        <button type="button" onclick="openSettingModal('platforms', ${idx})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold">✏️ Edit</button>
                        <button type="button" onclick="deleteSettingItem('platforms', ${idx})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold">🗑️</button>
                    </td>
                </tr>
            `;
        });
        if (platMatches === 0) {
            platBody.innerHTML = `<tr><td colspan="4" class="text-center text-slate-500 italic py-4">No matching platforms found.</td></tr>`;
        }
    }

    const catBody = document.getElementById('tableCategoriesBody');
    if (catBody) {
        catBody.innerHTML = '';
        let catGroupMatches = 0;
        CATEGORY_GROUPS.forEach((grp, gIdx) => {
            const allItems = AppState.settings.categoryGroups[grp] || [];
            const groupMatchesQuery = qCat && grp.toLowerCase().includes(qCat);
            const filteredEntries = allItems
                .map((item, idx) => ({ item, idx }))
                .filter(({ item }) => !qCat || groupMatchesQuery || String(item).toLowerCase().includes(qCat));

            if (qCat && filteredEntries.length === 0 && !groupMatchesQuery) return;
            catGroupMatches++;

            catBody.innerHTML += `
                <tr class="bg-slate-950/90">
                    <td colspan="2" class="font-extrabold text-[10px] uppercase text-sky-400 tracking-wider py-2 px-2.5">${escapeHtml(grp)}</td>
                </tr>
            `;
            if (filteredEntries.length === 0) {
                catBody.innerHTML += `
                    <tr>
                        <td class="text-slate-500 italic text-[11px] pl-4">No categories under this group yet.</td>
                        <td class="text-center">
                            <button type="button" data-action="add-cat" data-group-idx="${gIdx}" class="cat-setting-btn px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded text-[10px] font-bold cursor-pointer">+ Add</button>
                        </td>
                    </tr>
                `;
            } else {
                filteredEntries.forEach(({ item, idx }) => {
                    catBody.innerHTML += `
                        <tr>
                            <td class="font-semibold text-white pl-4">${escapeHtml(item)}</td>
                            <td class="text-center space-x-1 whitespace-nowrap">
                                <button type="button" data-action="edit-cat" data-group-idx="${gIdx}" data-item-idx="${idx}" class="cat-setting-btn px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold cursor-pointer">✏️ Edit</button>
                                <button type="button" data-action="del-cat" data-group-idx="${gIdx}" data-item-idx="${idx}" class="cat-setting-btn px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold cursor-pointer">🗑️</button>
                            </td>
                        </tr>
                    `;
                });
            }
        });
        if (catGroupMatches === 0) {
            catBody.innerHTML = `<tr><td colspan="2" class="text-center text-slate-500 italic py-4">No matching concern categories found.</td></tr>`;
        }
    }

    const actBody = document.getElementById('tableActionsTakenBody');
    if (actBody) {
        actBody.innerHTML = '';
        let actMatches = 0;
        (AppState.settings.actionsTaken || []).forEach((item, idx) => {
            if (qAct && !String(item).toLowerCase().includes(qAct)) return;
            actMatches++;
            actBody.innerHTML += `
                <tr>
                    <td class="font-bold text-white">${escapeHtml(item)}</td>
                    <td class="text-center space-x-1 whitespace-nowrap">
                        <button type="button" onclick="openSettingModal('actionsTaken', ${idx})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold">✏️ Edit</button>
                        <button type="button" onclick="deleteSettingItem('actionsTaken', ${idx})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold">🗑️</button>
                    </td>
                </tr>
            `;
        });
        if (actMatches === 0) {
            actBody.innerHTML = `<tr><td colspan="2" class="text-center text-slate-500 italic py-4">No matching actions taken found.</td></tr>`;
        }
    }

    const ttBody = document.getElementById('tableTicketTypesBody');
    if (ttBody) {
        ttBody.innerHTML = '';
        let typeMatches = 0;
        AppState.settings.ticketTypes.forEach((item, idx) => {
            if (qType && !String(item).toLowerCase().includes(qType)) return;
            typeMatches++;
            ttBody.innerHTML += `
                <tr>
                    <td class="font-bold text-white">${escapeHtml(item)}</td>
                    <td class="text-center space-x-1">
                        <button type="button" onclick="openSettingModal('ticketTypes', ${idx})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold">✏️ Edit</button>
                        <button type="button" onclick="deleteSettingItem('ticketTypes', ${idx})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold">🗑️</button>
                    </td>
                </tr>
            `;
        });
        if (typeMatches === 0) {
            ttBody.innerHTML = `<tr><td colspan="2" class="text-center text-slate-500 italic py-4">No matching classifications found.</td></tr>`;
        }
    }
}

function togglePlatformAutoGen(idx) {
    const p = AppState.settings.platforms[idx];
    if (!p || typeof p === 'string') return;
    p.autoGen = !p.autoGen;
    persistLocalSettingsCache();
    renderSettingsTables();
    markSettingsDirty(true);
    saveAllSettingsToCloud(true);
}

document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.cat-setting-btn');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const gIdx = parseInt(btn.getAttribute('data-group-idx'), 10);
    const grp = CATEGORY_GROUPS[gIdx];
    if (!grp) return;

    if (action === 'add-cat') {
        openSettingModal('categories', null, grp);
    } else if (action === 'edit-cat') {
        const itemIdx = parseInt(btn.getAttribute('data-item-idx'), 10);
        openSettingModal('categories', itemIdx, grp);
    } else if (action === 'del-cat') {
        const itemIdx = parseInt(btn.getAttribute('data-item-idx'), 10);
        deleteSettingItem('categories', itemIdx, grp);
    }
});

function openSettingModal(type, index, groupName = null) {
    ensureCategoryGroupsInitialized();
    const modal = document.getElementById('settingItemModal');
    if (!modal) return;
    document.getElementById('settingModalType').value = type;
    document.getElementById('settingModalIndex').value = index !== null && index !== undefined ? index : '';

    const container = document.getElementById('settingModalFieldsContainer');
    document.getElementById('settingModalTitle').textContent = index !== null ? `Edit ${type}` : `Add New ${type}`;

    if (type === 'platforms') {
        let pName = "", pPrefix = "", pAuto = true;
        if (index !== null && index !== undefined) {
            let p = AppState.settings.platforms[index];
            pName = typeof p === 'string' ? p : p.name;
            pPrefix = typeof p === 'string' ? 'CPAO' : (p.prefix || 'CPAO');
            pAuto = typeof p === 'string' ? false : !!p.autoGen;
        }
        container.innerHTML = `
            <div><label class="block text-slate-400 text-[10px] font-bold uppercase mb-1">Platform Name</label><input type="text" id="modalPlatformName" value="${escapeHtml(pName)}" required class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"></div>
            <div><label class="block text-slate-400 text-[10px] font-bold uppercase mb-1">Ticket Prefix (Optional)</label><input type="text" id="modalPlatformPrefix" value="${escapeHtml(pPrefix)}" placeholder="Optional (leave blank if manual)" class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-amber-400 font-mono"></div>
            <div><label class="flex items-center gap-2 text-xs font-bold text-sky-400"><input type="checkbox" id="modalPlatformAutoGen" ${pAuto ? 'checked' : ''}> Auto-Generate Ticket Number</label></div>
        `;
    } else if (type === 'categories') {
        const selectedGroup = groupName || CATEGORY_GROUPS[0];
        let val = "";
        if (index !== null && index !== undefined && AppState.settings.categoryGroups[selectedGroup]) {
            val = AppState.settings.categoryGroups[selectedGroup][index] || "";
        }
        const groupOptionsHtml = CATEGORY_GROUPS.map(g =>
            `<option value="${escapeHtml(g)}" ${g === selectedGroup ? 'selected' : ''}>${escapeHtml(g)}</option>`
        ).join('');

        container.innerHTML = `
            <input type="hidden" id="modalOriginalCategoryGroup" value="${escapeHtml(selectedGroup)}">
            <input type="hidden" id="modalOriginalCategoryName" value="${escapeHtml(val)}">
            <div>
                <label class="block text-slate-400 text-[10px] font-bold uppercase mb-1">Concern Category Group</label>
                <select id="modalCategoryGroup" class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-amber-400 font-bold">
                    ${groupOptionsHtml}
                </select>
            </div>
            <div>
                <label class="block text-slate-400 text-[10px] font-bold uppercase mb-1">Concern Category Name</label>
                <input type="text" id="modalSettingValue" value="${escapeHtml(val)}" required placeholder="Enter concern category..." class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white">
            </div>
        `;
    } else {
        let val = "";
        if (index !== null && index !== undefined) val = AppState.settings[type][index] || "";
        container.innerHTML = `
            <div><label class="block text-slate-400 text-[10px] font-bold uppercase mb-1">Item Value / Name</label><input type="text" id="modalSettingValue" value="${escapeHtml(val)}" required class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"></div>
        `;
    }
    modal.style.display = 'flex';
}

function closeSettingModal() { document.getElementById('settingItemModal').style.display = 'none'; }

function recordSettingRenameAlias(settingType, oldVal, newVal) {
    const oldClean = String(oldVal || '').trim();
    const newClean = String(newVal || '').trim();
    if (!oldClean || !newClean || oldClean === newClean) return;
    if (!window.__ltoSettingRenameAliases) {
        window.__ltoSettingRenameAliases = { categories: {}, platforms: {}, actionsTaken: {}, statuses: {}, ticketTypes: {} };
    }
    const bucket = window.__ltoSettingRenameAliases[settingType];
    if (!bucket) return;
    const oldLower = oldClean.toLowerCase();
    // Chain any prior aliases that pointed to oldLower
    Object.keys(bucket).forEach(k => {
        if (String(bucket[k] || '').trim().toLowerCase() === oldLower) {
            bucket[k] = newClean;
        }
    });
    bucket[oldLower] = newClean;
}

function resolveSettingRenameAlias(settingType, rawVal) {
    const clean = String(rawVal || '').trim();
    if (!clean) return clean;
    const bucket = window.__ltoSettingRenameAliases && window.__ltoSettingRenameAliases[settingType];
    if (!bucket) return clean;
    return bucket[clean.toLowerCase()] || clean;
}

function invalidateReportCacheAndRefresh(refreshPreview = false) {
    window.__ltoReportSummaryCache = { key: '', ts: 0, buckets: null };
    populateReportFilterDropdowns();
    if (document.getElementById('viewReports')?.style.display !== 'none') {
        generateReport();
        if (refreshPreview) {
            const pm = document.getElementById('endorsePreviewModal');
            if (pm && pm.style.display === 'flex' && pm.dataset.previewSource === 'report') {
                printReportDocument();
            }
        }
    }
}

async function propagateCategoryRenameAcrossSystem(oldCategoryName, newCategoryName) {
    const oldClean = String(oldCategoryName || '').trim();
    const newClean = String(newCategoryName || '').trim();
    if (!oldClean || !newClean || oldClean === newClean) return 0;

    recordSettingRenameAlias('categories', oldClean, newClean);

    let updatedCount = 0;
    const oldLower = oldClean.toLowerCase();
    const modifiedTickets = [];

    AppState.tickets.forEach((t, idx) => {
        if (String(t.category || '').trim().toLowerCase() === oldLower) {
            t.category = newClean;
            updatedCount++;
            modifiedTickets.push({ ticket: t, idx });
        }
    });

    if (updatedCount > 0) {
        saveStorage();
        renderTable();
        updateKPIs();
        for (const item of modifiedTickets) {
            const targetRow = item.ticket.rowIndex || (item.idx + 2);
            enqueuePendingTicketSync(item.ticket, true, targetRow);
        }
        flushPendingSyncQueue(true);
    }

    invalidateReportCacheAndRefresh();
    return updatedCount;
}

async function propagateSettingRenameAcrossLogs(settingType, oldValue, newValue) {
    const oldClean = String(oldValue || '').trim();
    const newClean = String(newValue || '').trim();
    if (!oldClean || !newClean || oldClean === newClean) return 0;

    const fieldMap = {
        ticketTypes: 'ticketType',
        platforms: 'platform',
        actionsTaken: 'actionTaken',
        statuses: 'status'
    };
    const ticketField = fieldMap[settingType];
    if (!ticketField) return 0;

    recordSettingRenameAlias(settingType, oldClean, newClean);

    let updatedCount = 0;
    const oldLower = oldClean.toLowerCase();
    const modifiedTickets = [];

    (AppState.tickets || []).forEach((t, idx) => {
        if (String(t[ticketField] || '').trim().toLowerCase() === oldLower) {
            t[ticketField] = newClean;
            updatedCount++;
            modifiedTickets.push({ ticket: t, idx });
        }
    });

    if (updatedCount > 0) {
        saveStorage();
        renderTable();
        updateKPIs();
        for (const item of modifiedTickets) {
            const targetRow = item.ticket.rowIndex || (item.idx + 2);
            enqueuePendingTicketSync(item.ticket, true, targetRow);
        }
        flushPendingSyncQueue(true);
    }

    invalidateReportCacheAndRefresh();
    return updatedCount;
}

async function syncCurrentTicketClassificationsToOldLogs() {
    if (!isSuperAdmin() && !isAdminTL()) {
        showSystemAlert("Access Restricted", "Only Super Admin or AdminTL can bulk-update existing ticket classifications.", "🔒");
        return;
    }
    const configured = Array.isArray(AppState.settings?.ticketTypes) ? AppState.settings.ticketTypes : [];
    if (!configured.length) return;

    const findConfiguredByPrefix = (prefixLower) =>
        configured.find(c => String(c || '').trim().toLowerCase().startsWith(prefixLower)) || "";

    const targetSimple = findConfiguredByPrefix("simple");
    const targetComplex = findConfiguredByPrefix("complex");
    const targetHighTech = findConfiguredByPrefix("highly technical");

    let updatedCount = 0;
    const modifiedTickets = [];

    (AppState.tickets || []).forEach((t, idx) => {
        const curType = String(t.ticketType || '').trim();
        const curLower = curType.toLowerCase();
        let nextType = "";
        if (targetSimple && curLower.startsWith("simple") && curType !== targetSimple) {
            nextType = targetSimple;
        } else if (targetComplex && curLower.startsWith("complex") && curType !== targetComplex) {
            nextType = targetComplex;
        } else if (targetHighTech && curLower.startsWith("highly technical") && curType !== targetHighTech) {
            nextType = targetHighTech;
        }
        if (nextType) {
            t.ticketType = nextType;
            updatedCount++;
            modifiedTickets.push({ ticket: t, idx });
        }
    });

    if (updatedCount === 0) {
        showToast("All existing ticket logs already match the current Ticket Classifications.");
        return;
    }

    saveStorage();
    renderTable();
    updateKPIs();
    for (const item of modifiedTickets) {
        const targetRow = item.ticket.rowIndex || (item.idx + 2);
        enqueuePendingTicketSync(item.ticket, true, targetRow);
    }
    flushPendingSyncQueue(false);
    showToast(`Updated ${updatedCount} existing log(s) to the current Ticket Classifications & syncing to Google Sheets.`);
}

async function saveSettingItemForm(e) {
    e.preventDefault();
    ensureCategoryGroupsInitialized();
    const type = document.getElementById('settingModalType').value;
    const indexStr = document.getElementById('settingModalIndex').value;
    const index = indexStr !== '' ? parseInt(indexStr, 10) : null;

    if (type === 'platforms') {
        const name = document.getElementById('modalPlatformName').value.trim();
        const autoGen = document.getElementById('modalPlatformAutoGen').checked;
        const rawPrefix = document.getElementById('modalPlatformPrefix').value.trim();
        const prefix = rawPrefix || (autoGen ? "CPAO" : "");
        const oldPlatObj = (index !== null && AppState.settings.platforms[index]) ? AppState.settings.platforms[index] : null;
        const oldPlatName = oldPlatObj ? (typeof oldPlatObj === 'string' ? oldPlatObj : oldPlatObj.name) : "";
        if (!name) return;
        const obj = { name, prefix, autoGen };
        if (index !== null) {
            AppState.settings.platforms[index] = obj;
        } else {
            const existingIdx = (AppState.settings.platforms || []).findIndex(p => {
                const pn = String(typeof p === 'string' ? p : (p && p.name) || '').trim().toLowerCase();
                return pn === name.toLowerCase();
            });
            if (existingIdx !== -1) AppState.settings.platforms[existingIdx] = obj;
            else AppState.settings.platforms.push(obj);
        }
        if (oldPlatName && oldPlatName !== name) {
            const updatedLogsCount = await propagateSettingRenameAcrossLogs('platforms', oldPlatName, name);
            if (updatedLogsCount > 0) {
                showToast(`Platform renamed & updated across ${updatedLogsCount} existing log(s).`);
            }
        }
    } else if (type === 'categories') {
        const chosenGroup = document.getElementById('modalCategoryGroup').value;
        const originalGroup = document.getElementById('modalOriginalCategoryGroup')?.value || chosenGroup;
        const originalName = document.getElementById('modalOriginalCategoryName')?.value || "";
        const val = document.getElementById('modalSettingValue').value.trim();
        if (!val) return;
        if (!AppState.settings.categoryGroups[chosenGroup]) AppState.settings.categoryGroups[chosenGroup] = [];

        if (index !== null && AppState.settings.categoryGroups[originalGroup]?.[index] !== undefined) {
            if (originalGroup === chosenGroup) {
                AppState.settings.categoryGroups[chosenGroup][index] = val;
            } else {
                AppState.settings.categoryGroups[originalGroup].splice(index, 1);
                const existsInNew = AppState.settings.categoryGroups[chosenGroup].some(c => c.toLowerCase() === val.toLowerCase());
                if (!existsInNew) AppState.settings.categoryGroups[chosenGroup].push(val);
            }
            syncFlatCategoriesFromGroups();
            if (originalName && originalName !== val) {
                const updatedLogsCount = await propagateCategoryRenameAcrossSystem(originalName, val);
                if (updatedLogsCount > 0) {
                    showToast(`Category renamed & updated across ${updatedLogsCount} existing log(s).`);
                }
            }
        } else {
            const exists = AppState.settings.categoryGroups[chosenGroup].some(c => c.toLowerCase() === val.toLowerCase());
            if (!exists) AppState.settings.categoryGroups[chosenGroup].push(val);
            syncFlatCategoriesFromGroups();
        }
    } else {
        const val = document.getElementById('modalSettingValue').value.trim();
        const oldVal = (index !== null && AppState.settings[type]) ? AppState.settings[type][index] : "";
        if (index !== null) AppState.settings[type][index] = val;
        else AppState.settings[type].push(val);
        if (oldVal && oldVal !== val && (type === 'ticketTypes' || type === 'actionsTaken' || type === 'statuses')) {
            const updatedLogsCount = await propagateSettingRenameAcrossLogs(type, oldVal, val);
            if (updatedLogsCount > 0) {
                const label = type === 'ticketTypes' ? 'Ticket Classification' : (type === 'statuses' ? 'Status' : 'Action Taken');
                showToast(`${label} renamed & updated across ${updatedLogsCount} existing log(s).`);
            }
        }
    }

    persistLocalSettingsCache();
    renderSettingsTables();
    populateDropdowns();
    invalidateReportCacheAndRefresh(true);
    closeSettingModal();
    setSettingsFeedbackBanner("Syncing updated setting to Google Sheets...", "saving");
    let synced = await saveAllSettingsToCloud(true, { skipUiRefresh: true });
    if (!synced) {
        await new Promise(r => setTimeout(r, 1200));
        synced = await saveAllSettingsToCloud(true, { skipUiRefresh: true });
    }
    if (synced) {
        lastSettingsSavedAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        setSettingsFeedbackBanner("Setting saved and synced to Google Sheets.", "success");
        showToast("Setting saved & synced to Google Sheets.");
    } else {
        const errHint = lastSettingsSyncError ? ` (${lastSettingsSyncError})` : "";
        setSettingsFeedbackBanner(`Setting saved locally — cloud sync queued${errHint}. Retrying automatically...`, "dirty");
        showToast(`Setting saved locally — cloud sync queued${errHint}`);
        setTimeout(() => { if (hasPendingSettingsSync()) saveAllSettingsToCloud(true, { skipUiRefresh: true }); }, 4000);
    }
}

function deleteSettingItem(type, index, groupName = null) {
    ensureCategoryGroupsInitialized();
    showSystemConfirm("Delete Item", "Are you sure you want to delete this item?", () => {
        if (type === 'categories' && groupName && AppState.settings.categoryGroups[groupName]) {
            AppState.settings.categoryGroups[groupName].splice(index, 1);
            syncFlatCategoriesFromGroups();
        } else {
            AppState.settings[type].splice(index, 1);
        }
        persistLocalSettingsCache();
        renderSettingsTables();
        populateDropdowns();
        invalidateReportCacheAndRefresh(true);
        showToast("Item deleted successfully.");
        saveAllSettingsToCloud(true, { skipUiRefresh: true });
    });
}

function renderModalCustomFields() {
    const container = document.getElementById('modalCustomFieldsContainer');
    if(!container) return;
    container.innerHTML = '';
    if(!AppState.settings.customFields || AppState.settings.customFields.length === 0) return;
    AppState.settings.customFields.forEach(cf => {
        container.innerHTML += `<div><label class="block text-slate-400 font-bold mb-1 uppercase text-[10px]">${escapeHtml(cf.label)}</label><input type="text" id="customField_${cf.id}" class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"></div>`;
    });
}

function renderTableHeadersAndColumns() {
    const headerRow = document.getElementById('tableHeaderRow');
    if(!headerRow) return;
    headerRow.innerHTML = `
        <th class="text-center">#</th><th class="text-center">ACTIONS</th><th>ADMIN NO.</th><th>PLATFORM</th>
        <th>REFERRAL / TICKET NO.</th><th>DATE RECEIVED</th><th>CATEGORY</th><th>TYPE OF TICKET</th><th>INQUIRY / COMPLAINT</th>
        <th>NAME OF COMPLAINANT</th><th>DETAILS OF TICKET</th><th>DETAILS OF RESPONSE</th><th>ACTION TAKEN</th>
        <th class="text-center">STATUS</th><th>REMARKS</th>
    `;
}

function selectDirectoryRegionForDetails(idx) {
    if (idx < 0 || idx >= AppState.directory.length) {
        selectedDirectoryIndex = 0;
    } else {
        selectedDirectoryIndex = idx;
    }
    renderDirectoryTable();
}

function renderDirectoryTable() {
    ensureDirectoryOfficialsInitialized();
    const tbody = document.getElementById('directoryTableBody');
    const detailBody = document.getElementById('directoryDetailTableBody');
    const detailTitle = document.getElementById('selectedRegionDetailsTitle');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (!AppState.directory || AppState.directory.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-8 text-slate-400 text-xs">No LTO directory entries found. Click <strong>+ Add Region / Office</strong> above.</td></tr>`;
        if (detailBody) {
            detailBody.innerHTML = `<tr><td colspan="8" class="text-center py-6 text-slate-500 text-xs">No region record selected.</td></tr>`;
        }
        return;
    }

    if (selectedDirectoryIndex < 0 || selectedDirectoryIndex >= AppState.directory.length) {
        selectedDirectoryIndex = 0;
    }

    AppState.directory.forEach((d, idx) => {
        const isSelected = idx === selectedDirectoryIndex;
        const offCount = (d.officials || []).length;
        const tr = document.createElement('tr');
        tr.className = isSelected ? 'bg-sky-950/35 transition' : 'hover:bg-slate-800/40 transition';
        tr.innerHTML = `
            <td class="font-bold text-white cursor-pointer" onclick="selectDirectoryRegionForDetails(${idx})">
                <div class="flex items-center gap-2">
                    <span>${escapeHtml(d.office)}</span>
                    ${isSelected ? '<span class="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[9px] font-extrabold uppercase">Viewing</span>' : ''}
                </div>
            </td>
            <td class="font-mono font-bold text-amber-400 cursor-pointer" onclick="selectDirectoryRegionForDetails(${idx})">${escapeHtml(d.code || 'RO')}</td>
            <td class="text-slate-200 cursor-pointer" onclick="selectDirectoryRegionForDetails(${idx})">
                <span>${escapeHtml(d.chief)}</span>
                <span class="ml-2 px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 text-[9px] font-bold">${offCount} Official${offCount === 1 ? '' : 's'}</span>
            </td>
            <td class="text-center space-x-1 whitespace-nowrap">
                <button type="button" onclick="editDirectoryRegionRow(${idx})" class="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[10px] font-bold shadow transition">✏️ Edit</button>
                <button type="button" onclick="deleteDirectoryItem(${idx})" class="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] font-bold transition">🗑️ Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    if (detailBody) {
        const activeRegion = AppState.directory[selectedDirectoryIndex];
        if (detailTitle && activeRegion) {
            detailTitle.textContent = `Selected Region Directory Details — ${activeRegion.office} (${activeRegion.code})`;
        }
        detailBody.innerHTML = activeRegion ? `
            <tr class="bg-slate-950/50">
                <td class="font-mono font-bold text-amber-400 whitespace-nowrap">${escapeHtml(activeRegion.code || 'RO')}</td>
                <td class="font-bold text-white">${escapeHtml(activeRegion.office)}</td>
                <td class="text-slate-100">${escapeHtml(activeRegion.chief)}</td>
                <td><span class="text-sky-400 font-semibold">${escapeHtml(activeRegion.position)}</span></td>
                <td class="text-slate-300">${escapeHtml(activeRegion.address)}</td>
                <td class="font-mono text-slate-300 whitespace-nowrap">${escapeHtml(activeRegion.number || '—')}</td>
                <td class="font-mono text-amber-400 whitespace-nowrap">${escapeHtml(activeRegion.email || '—')}</td>
                <td class="text-center space-x-1 whitespace-nowrap">
                    <button type="button" onclick="editDirectoryRegionRow(${selectedDirectoryIndex})" class="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-[10px] font-bold">✏️ Edit Officials</button>
                    <button type="button" onclick="deleteDirectoryItem(${selectedDirectoryIndex})" class="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] font-bold">🗑️ Delete</button>
                </td>
            </tr>
        ` : '';
    }
}

function editDirectoryRegionRow(index) {
    selectedDirectoryIndex = index;
    activeOfficialsRegionIndex = index;
    renderDirectoryTable();
    openRegionOfficialsPage(index);
}

function openRegionOfficialsPage(regionIdx) {
    ensureDirectoryOfficialsInitialized();
    if (regionIdx < 0 || regionIdx >= AppState.directory.length) return;
    activeOfficialsRegionIndex = regionIdx;
    selectedDirectoryIndex = regionIdx;

    const viewsToHide = ['viewLogs', 'viewAccomplishment', 'viewReports', 'viewWorkflow', 'viewClipboard', 'viewWorkday', 'viewDirectory', 'viewTemplate', 'viewUsers', 'viewSettings'];
    viewsToHide.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    const offView = document.getElementById('viewDirectoryOfficials');
    if (offView) offView.style.display = 'flex';

    renderRegionOfficialsTable();
}

function backToDirectoryFromOfficials() {
    const offView = document.getElementById('viewDirectoryOfficials');
    if (offView) offView.style.display = 'none';
    switchMainTab('directory');
}

function renderRegionOfficialsTable() {
    ensureDirectoryOfficialsInitialized();
    const region = AppState.directory[activeOfficialsRegionIndex];
    const titleEl = document.getElementById('regionOfficialsPageTitle');
    const subEl = document.getElementById('regionOfficialsPageSubtitle');
    const tbody = document.getElementById('regionOfficialsTableBody');
    if (!region || !tbody) return;

    if (titleEl) {
        titleEl.textContent = `👔 ${region.office} (${region.code}) — Regional Director, Asst. RD & Chiefs`;
    }
    if (subEl) {
        subEl.textContent = `${region.address || ''} • ${region.email || ''}`;
    }

    const list = region.officials || [];
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-8 text-slate-400 text-xs">No officials listed for this region yet. Click <strong>+ Add Official</strong> above.</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map((off, idx) => `
        <tr class="hover:bg-slate-800/40 transition">
            <td><span class="chip-pill">${escapeHtml(off.roleRank || 'Chief')}</span></td>
            <td class="font-bold text-white">${escapeHtml(off.name || '')}</td>
            <td class="text-sky-400 font-semibold">${escapeHtml(off.position || '')}</td>
            <td class="text-slate-300">${escapeHtml(off.division || region.office || '')}</td>
            <td class="font-mono text-amber-400">${escapeHtml(off.email || region.email || '—')}</td>
            <td class="font-mono text-slate-300">${escapeHtml(off.number || region.number || '—')}</td>
            <td class="text-center space-x-1 whitespace-nowrap">
                <button type="button" onclick="openOfficialModal(${idx})" class="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-[10px] font-bold">✏️ Edit</button>
                <button type="button" onclick="deleteOfficialItem(${idx})" class="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] font-bold">🗑️ Delete</button>
            </td>
        </tr>
    `).join('');
}

function openOfficialModal(offIdx = null) {
    ensureDirectoryOfficialsInitialized();
    const modal = document.getElementById('officialModal');
    if (!modal) return;
    const region = AppState.directory[activeOfficialsRegionIndex];
    const list = region?.officials || [];

    if (offIdx !== null && offIdx !== undefined && list[offIdx]) {
        const off = list[offIdx];
        document.getElementById('editOfficialIndex').value = offIdx;
        document.getElementById('officialModalTitle').textContent = `Edit Official (${region.code})`;
        populateOfficialRoleRankDropdown(off.roleRank || 'Chief');
        document.getElementById('offChiefName').value = off.name || '';
        document.getElementById('offDivision').value = off.division || region.office || '';
        document.getElementById('offNumber').value = off.number || region.number || '';
        document.getElementById('offEmail').value = off.email || region.email || '';
    } else {
        document.getElementById('editOfficialIndex').value = '';
        document.getElementById('officialModalTitle').textContent = `Add Official (${region?.code || 'RO'})`;
        populateOfficialRoleRankDropdown('Chief');
        document.getElementById('offChiefName').value = '';
        document.getElementById('offDivision').value = region?.office || '';
        document.getElementById('offNumber').value = region?.number || '';
        document.getElementById('offEmail').value = region?.email || '';
    }
    modal.style.display = 'flex';
}

function closeOfficialModal() {
    const modal = document.getElementById('officialModal');
    if (modal) modal.style.display = 'none';
}

function saveOfficialForm(e) {
    e.preventDefault();
    ensureDirectoryOfficialsInitialized();
    const region = AppState.directory[activeOfficialsRegionIndex];
    if (!region) return;

    const selectedRoleRank = document.getElementById('offRoleRank').value;
    const item = {
        roleRank: selectedRoleRank,
        name: document.getElementById('offChiefName').value.trim(),
        position: selectedRoleRank,
        division: document.getElementById('offDivision').value.trim(),
        number: document.getElementById('offNumber').value.trim(),
        email: document.getElementById('offEmail').value.trim()
    };

    const editIdx = document.getElementById('editOfficialIndex').value;
    if (editIdx !== '') {
        region.officials[parseInt(editIdx, 10)] = item;
    } else {
        region.officials.push(item);
    }

    if (item.roleRank === 'Regional Director' || !region.chief) {
        region.chief = item.name;
        region.position = item.position || 'Regional Director';
        if (item.email) region.email = item.email;
    }

    saveDirectoryStorage();
    renderRegionOfficialsTable();
    renderDirectoryTable();
    closeOfficialModal();
    showToast("Regional official saved successfully.");
}

function deleteOfficialItem(offIdx) {
    ensureDirectoryOfficialsInitialized();
    const region = AppState.directory[activeOfficialsRegionIndex];
    if (!region) return;
    showSystemConfirm("Delete Official", "Remove this official from the region directory?", () => {
        region.officials.splice(offIdx, 1);
        saveDirectoryStorage();
        renderRegionOfficialsTable();
        renderDirectoryTable();
        showToast("Official removed.");
    });
}

function openDirectoryModal(index = null) {
    if (!isAdminTL() && !isSuperAdmin()) return;
    const modal = document.getElementById('directoryModal');
    if (!modal) return;

    if (index !== null && index !== undefined && AppState.directory[index]) {
        const d = AppState.directory[index];
        document.getElementById('editDirectoryIndex').value = index;
        document.getElementById('directoryModalTitle').textContent = `Edit Directory (${d.office})`;
        document.getElementById('dirAgencyCode').value = d.code || '';
        document.getElementById('dirOfficeName').value = d.office || '';
        document.getElementById('dirChiefName').value = d.chief || '';
        document.getElementById('dirPosition').value = d.position || 'Regional Director';
        document.getElementById('dirAddress').value = d.address || '';
        document.getElementById('dirNumber').value = d.number || '';
        document.getElementById('dirEmail').value = d.email || '';
    } else {
        document.getElementById('editDirectoryIndex').value = '';
        document.getElementById('directoryModalTitle').textContent = `Add LTO Directory Office`;
        document.getElementById('dirAgencyCode').value = 'RO';
        document.getElementById('dirOfficeName').value = '';
        document.getElementById('dirChiefName').value = '';
        document.getElementById('dirPosition').value = 'Regional Director';
        document.getElementById('dirAddress').value = '';
        document.getElementById('dirNumber').value = '';
        document.getElementById('dirEmail').value = '';
    }
    modal.style.display = 'flex';
}

function closeDirectoryModal() { document.getElementById('directoryModal').style.display = 'none'; }

function saveDirectoryForm(e) {
    e.preventDefault();
    const code = document.getElementById('dirAgencyCode').value.trim();
    const office = document.getElementById('dirOfficeName').value.trim();
    const chief = document.getElementById('dirChiefName').value.trim();
    const position = document.getElementById('dirPosition').value.trim();
    const address = document.getElementById('dirAddress').value.trim();
    const number = document.getElementById('dirNumber').value.trim();
    const email = document.getElementById('dirEmail').value.trim();

    const editIdx = document.getElementById('editDirectoryIndex').value;
    const existingOfficials = editIdx !== '' && AppState.directory[parseInt(editIdx, 10)]
        ? (AppState.directory[parseInt(editIdx, 10)].officials || [])
        : [];
    const dirData = { code, office, chief, position, address, number, email, officials: existingOfficials };

    if (editIdx !== '') {
        const parsedIdx = parseInt(editIdx, 10);
        AppState.directory[parsedIdx] = dirData;
        selectedDirectoryIndex = parsedIdx;
        activeOfficialsRegionIndex = parsedIdx;
    } else {
        AppState.directory.push(dirData);
        selectedDirectoryIndex = AppState.directory.length - 1;
        activeOfficialsRegionIndex = selectedDirectoryIndex;
    }

    saveDirectoryStorage();
    renderDirectoryTable();
    renderRegionOfficialsTable();
    closeDirectoryModal();
    showToast("LTO Directory saved successfully.");
}

function deleteDirectoryItem(idx) {
    const targetIdx = parseInt(idx, 10);
    if (isNaN(targetIdx) || targetIdx < 0 || targetIdx >= AppState.directory.length) return;
    const entryLabel = AppState.directory[targetIdx]?.office || "this entry";
    showSystemConfirm("Delete Directory", `Are you sure you want to delete ${entryLabel}?`, () => {
        AppState.directory.splice(targetIdx, 1);
        if (selectedDirectoryIndex > targetIdx) {
            selectedDirectoryIndex--;
        } else if (selectedDirectoryIndex >= AppState.directory.length) {
            selectedDirectoryIndex = Math.max(0, AppState.directory.length - 1);
        }
        if (activeOfficialsRegionIndex > targetIdx) {
            activeOfficialsRegionIndex--;
        } else if (activeOfficialsRegionIndex >= AppState.directory.length) {
            activeOfficialsRegionIndex = Math.max(0, AppState.directory.length - 1);
        }
        saveDirectoryStorage();
        renderDirectoryTable();
        showToast("Directory entry deleted successfully.");
    });
}


function sanitizeDocxTemplateHtml(html) {
    let cleaned = String(html || '');
    // Strip embedded/hidden Word images (e.g., old attachments, shapes, or header logos)
    cleaned = cleaned.replace(/<img\b[^>]*>/gi, '');
    // Remove paragraphs that became empty after stripping images
    cleaned = cleaned.replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '');
    return cleaned.trim();
}

function renderDocxEndorsementTemplateHtml(templateHtml, data) {
    const enrichedData = {
        ...(data || {}),
        headerBlock: buildStandardLetterHeaderHtml()
    };
    const filledHtml = replaceEndorsementTokens(templateHtml || '', enrichedData);
    return `
        <div class="docx-endorsement-body space-y-3" style="font-family:Arial,Helvetica,sans-serif;font-size:12pt;line-height:1.35;color:#000000;text-align:justify;">
            ${filledHtml}
        </div>
        ${data && data.attachmentHtml ? data.attachmentHtml : ''}
    `;
}

async function handleDocxTemplateUpload(event) {
    const file = event && event.target && event.target.files ? event.target.files[0] : null;
    if (!file) return;
    const isHtmlTpl = /\.html?$/i.test(file.name);
    if (!isHtmlTpl && (typeof mammoth === 'undefined' || !mammoth.convertToHtml)) {
        showSystemAlert("Library Unavailable", "DOCX parser is still loading or unavailable. Please check your internet connection and try again.", "⚠️");
        return;
    }
    try {
        let htmlContent = '';
        if (isHtmlTpl) {
            const rawHtml = await file.text();
            const bodyMatch = rawHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            htmlContent = (bodyMatch ? bodyMatch[1] : rawHtml).trim();
        } else {
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.convertToHtml(
                { arrayBuffer },
                {
                    convertImage: mammoth.images.imgElement(function () {
                        return Promise.resolve({ src: '' });
                    })
                }
            );
            htmlContent = sanitizeDocxTemplateHtml(result && result.value ? result.value : '');
        }
        if (!htmlContent) {
            showSystemAlert("Empty Template", "The selected .docx file appears to be empty.", "⚠️");
            return;
        }
        AppState.settings.endorsementDocxTemplateHtml = htmlContent;
        AppState.settings.endorsementDocxFileName = file.name;
        persistLocalSettingsCache();
        renderTemplateEditorUI();
        saveAllSettingsToCloud(true);
        showToast(`Loaded .docx template: ${file.name}`);
    } catch (err) {
        console.error(err);
        showSystemAlert("DOCX Import Error", "Could not read the selected .docx file. Please make sure it is a valid Word (.docx) document.", "❌");
    } finally {
        if (event && event.target) event.target.value = '';
    }
}

function removeDocxTemplate() {
    AppState.settings.endorsementDocxTemplateHtml = '';
    AppState.settings.endorsementDocxFileName = '';
    persistLocalSettingsCache();
    renderTemplateEditorUI();
    saveAllSettingsToCloud(true);
    showToast("Switched back to standard endorsement form.");
}

function syncDocxTemplateEditor() {
    const editor = document.getElementById('tplDocxEditor');
    if (!editor) return;
    AppState.settings.endorsementDocxTemplateHtml = editor.innerHTML;
    persistLocalSettingsCache();
    updateTemplateLivePreview();
}

function renderTemplateEditorUI() {
    getEndorsementFormConfig();

    const hasDocx = !!(AppState.settings.endorsementDocxTemplateHtml && AppState.settings.endorsementDocxTemplateHtml.trim());
    const banner = document.getElementById('tplDocxStatusBanner');
    const fileLabel = document.getElementById('tplDocxFileNameLabel');
    const removeBtn = document.getElementById('btnRemoveDocxTemplate');
    const docxWrap = document.getElementById('tplDocxEditorWrap');
    const docxEditor = document.getElementById('tplDocxEditor');
    const emptyPrompt = document.getElementById('tplEmptyUploadPrompt');

    if (banner) banner.classList.toggle('hidden', !hasDocx);
    if (fileLabel) fileLabel.textContent = AppState.settings.endorsementDocxFileName || 'Uploaded Template';
    if (removeBtn) removeBtn.classList.toggle('hidden', !hasDocx);
    if (docxWrap) docxWrap.classList.toggle('hidden', !hasDocx);
    if (emptyPrompt) emptyPrompt.classList.toggle('hidden', hasDocx);
    if (hasDocx && /\.docx$/i.test(AppState.settings.endorsementDocxFileName || '') && /<img\b/i.test(AppState.settings.endorsementDocxTemplateHtml || '')) {
        AppState.settings.endorsementDocxTemplateHtml = sanitizeDocxTemplateHtml(AppState.settings.endorsementDocxTemplateHtml);
        persistLocalSettingsCache();
    }
    if (hasDocx && docxEditor && document.activeElement !== docxEditor) {
        docxEditor.innerHTML = AppState.settings.endorsementDocxTemplateHtml;
    }

    updateTemplateLivePreview();
}

function updateTemplateLivePreview() {
    const preview = document.getElementById('templateLivePreview');
    if (!preview) return;

    const sampleData = {
        todayDate: formatDayMonthYear(new Date()),
        dateReceivedFormatted: formatDayMonthYear(new Date()),
        chiefName: 'ELMER J. DECENA',
        salutationTitle: 'Director',
        chiefLastName: 'Decena',
        chiefPosition: 'Regional Director',
        agencyName: 'Land Transportation Office – IV-A',
        officeName: 'Regional Office 4-A',
        officeAddress: 'Lipa City, Batangas',
        emailAddress: 'dmsacltocalabarzon@gmail.com',
        rdmpaoEmail: 'dmsacltocalabarzon@gmail.com',
        complainantName: 'Mr. Arn Molenilla Mangalindan',
        complainantEmail: 'arnmangalindan@gmail.com',
        platform: 'Facebook Messenger',
        ticketSubjectTerm: 'complaint',
        forwardedClause: ' and subsequently forwarded to “Isumbong mo kay Chief” (ltoco.feedback@gmail.com)',
        briefDescription: 'against a motor vehicle with license plate number <strong>CDA4810</strong> and body number <strong>MB507</strong>, recklessly driven along E. Rodriguez Ave., Antipolo, Rizal',
        dueDate: addWorkingDays(getTodayMMDDYYYY(), 20),
        ticketRefNo: 'CPAO-11122026-36-44',
        includeShowCause: true,
        signatureBlock: '<div class="font-bold text-xs text-slate-800 pl-6 mb-1">[SIGNED]</div><p class="font-extrabold uppercase text-xs text-slate-900">MARY MAY M. JACOB</p><p class="text-slate-800 text-xs">Head, LTO Strategic Communications</p><p class="text-slate-700 text-xs">Central – Public Assistance Office</p>',
        attachmentHtml: ''
    };

    const docxHtml = String(AppState.settings.endorsementDocxTemplateHtml || '').trim();
    preview.innerHTML = docxHtml
        ? renderDocxEndorsementTemplateHtml(docxHtml, sampleData)
        : renderStandardEndorsementLetterHtml(sampleData);

    preview.querySelectorAll('.endorse-header-logo-draggable').forEach(el => {
        el.style.cursor = 'grab';
        el.title = 'Drag to slide logo position';
        el.onpointerdown = (ev) => {
            ev.preventDefault();
            const startX = ev.clientX;
            const startY = ev.clientY;
            const initOffX = parseInt(document.getElementById('tplLogoOffsetX')?.value || '0', 10) || 0;
            const initOffY = parseInt(document.getElementById('tplLogoOffsetY')?.value || '0', 10) || 0;
            el.style.cursor = 'grabbing';
            const onMove = (mEv) => {
                const nextX = Math.max(-150, Math.min(240, initOffX + Math.round(mEv.clientX - startX)));
                const nextY = Math.max(-40, Math.min(40, initOffY + Math.round(mEv.clientY - startY)));
                if (document.getElementById('tplLogoOffsetX')) document.getElementById('tplLogoOffsetX').value = String(nextX);
                if (document.getElementById('tplLogoOffsetY')) document.getElementById('tplLogoOffsetY').value = String(nextY);
                if (document.getElementById('tplLogoOffsetXVal')) document.getElementById('tplLogoOffsetXVal').textContent = `${nextX}px`;
                if (document.getElementById('tplLogoOffsetYVal')) document.getElementById('tplLogoOffsetYVal').textContent = `${nextY}px`;
                preview.querySelectorAll('.endorse-header-logo-draggable').forEach(node => {
                    node.style.transform = `translate(${nextX}px, ${nextY}px)`;
                });
            };
            const onUp = () => {
                el.style.cursor = 'grab';
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
                syncFormTemplateFields();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        };
    });
}

function saveEndorsementTemplate() {
    if (AppState.settings.endorsementDocxTemplateHtml && AppState.settings.endorsementDocxTemplateHtml.trim()) {
        syncDocxTemplateEditor();
    } else {
        syncFormTemplateFields();
    }
    saveAllSettingsToCloud();
    showToast("Formal endorsement template saved successfully.");
}

function resetDefaultEndorsementTemplate() {
    showSystemConfirm("Reset Template", "Are you sure you want to reset the endorsement template to default?", () => {
        AppState.settings.endorsementForm = { ...STANDARD_ENDORSEMENT_TEMPLATE_FIELDS };
        AppState.settings.endorsementDocxTemplateHtml = '';
        AppState.settings.endorsementDocxFileName = '';
        renderTemplateEditorUI();
        saveAllSettingsToCloud();
        showToast("Template reset to default successfully.");
    });
}

function renderUsersTable() {
    const tbody = document.getElementById('userTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (!AppState.users || AppState.users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-slate-400 text-xs">No user accounts found. Click <strong>+ Add New User</strong> above.</td></tr>`;
        return;
    }

    const q = (document.getElementById('userSearchInput')?.value || '').trim().toLowerCase();
    const filteredUsers = AppState.users
        .map((u, idx) => ({ u, idx }))
        .filter(({ u }) => {
            if (!q) return true;
            const hay = [
                u.username,
                u.name,
                u.email,
                u.role,
                u.defaultPortal,
                u.scheduledPortal
            ].map(x => String(x || '').toLowerCase()).join(' ');
            return hay.includes(q);
        });

    if (filteredUsers.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-8 text-slate-400 text-xs">No user accounts match "<strong>${escapeHtml(q)}</strong>".</td></tr>`;
        return;
    }

    filteredUsers.forEach(({ u, idx }) => {
        const tr = document.createElement('tr');
        const roleColor = u.role === 'Super Admin' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30';
        const colorBadge = u.logColor && u.logColor !== 'Default' ? `<span class="inline-block w-4 h-4 rounded-full border border-slate-600 align-middle" style="background:${u.logColor}"></span> ${u.logColor}` : 'Default';

        let privs = [];
        if(u.canReports) privs.push('Reports');
        if(u.canDeleteLogs) privs.push('Delete');
        if(u.canManageUsers) privs.push('Users');
        if(u.canAccessSettings) privs.push('Settings');
        if(u.canFollowups === false) privs.push('No Follow-ups');
        const privsStr = privs.length > 0 ? privs.join(', ') : 'Standard Admin';
        const dateRangePart = (u.portalStartDate || u.portalEndDate)
            ? `${isoToMMDDYYYY(u.portalStartDate || u.portalEndDate)}${u.portalEndDate && u.portalEndDate !== u.portalStartDate ? ' to ' + isoToMMDDYYYY(u.portalEndDate) : ''} `
            : '';
        const timeRangePart = (u.portalStartTime || u.portalEndTime)
            ? `${formatHHMMTo12Hour(u.portalStartTime) || u.portalStartTime || ''}-${formatHHMMTo12Hour(u.portalEndTime) || u.portalEndTime || ''}`
            : '';
        const schedLabel = (u.scheduledPortal && (dateRangePart || timeRangePart))
            ? ` <span class="text-[10px] text-amber-300">(${escapeHtml((dateRangePart + timeRangePart).trim())}: ${escapeHtml(u.scheduledPortal)})</span>`
            : '';

        tr.innerHTML = `
            <td class="font-bold text-white">${escapeHtml(u.username)}</td>
            <td>
                <div>${escapeHtml(u.name || u.username)}</div>
                ${u.email ? `<div class="text-[10px] text-sky-400/90 font-mono">${escapeHtml(u.email)}</div>` : ''}
            </td>
            <td><span class="px-2 py-0.5 rounded text-[10px] font-extrabold border ${roleColor}">${escapeHtml(u.role || 'Admin')}</span></td>
            <td><span class="font-mono text-sky-400">${escapeHtml(u.defaultPortal || 'Any')}</span>${schedLabel}</td>
            <td class="text-[11px] text-slate-300">${escapeHtml(privsStr)}</td>
            <td>${colorBadge}</td>
            <td class="font-mono text-slate-400">••••••••</td>
            <td class="text-center space-x-1">
                <button type="button" onclick="openUserModal(${idx})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold">✏️ Edit</button>
                <button type="button" onclick="deleteUserAccount(${idx})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold">🗑️</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openUserModal(index = null) {
    if (!canUserManageUsers()) return;
    const modal = document.getElementById('userModal');
    if (!modal) return;

    const userPortal = document.getElementById('formUserDefaultPortal');
    if (userPortal && userPortal.options.length <= 1) populateDropdowns();

    if (index !== null && index !== undefined && AppState.users[index]) {
        const u = AppState.users[index];
        document.getElementById('editUserIndex').value = index;
        document.getElementById('userModalTitle').textContent = `Edit User Account (${u.username})`;
        document.getElementById('formUsername').value = u.username || '';
        document.getElementById('formUsername').readOnly = true;
        document.getElementById('formFullName').value = u.name || '';
        if (document.getElementById('formUserEmail')) document.getElementById('formUserEmail').value = u.email || '';
        document.getElementById('formUserRole').value = u.role || 'Admin';
        if (document.getElementById('formUserPassGroup')) document.getElementById('formUserPassGroup').style.display = 'none';
        if (document.getElementById('formUserPass')) {
            document.getElementById('formUserPass').required = false;
            document.getElementById('formUserPass').value = '';
        }
        if (document.getElementById('userPasswordToolsBox')) document.getElementById('userPasswordToolsBox').classList.remove('hidden');
        if (document.getElementById('formUserOverridePass')) document.getElementById('formUserOverridePass').value = '';
        if (document.getElementById('userOtpStatusMsg')) {
            document.getElementById('userOtpStatusMsg').classList.add('hidden');
            document.getElementById('userOtpStatusMsg').textContent = '';
        }
        document.getElementById('formUserDefaultPortal').value = u.defaultPortal || '';
        if (document.getElementById('formUserScheduledPortal')) document.getElementById('formUserScheduledPortal').value = u.scheduledPortal || '';
        setSystemDateInputValue('formUserPortalStartDate', u.portalStartDate ? mmddyyyyToISO(u.portalStartDate) : '');
        setSystemDateInputValue('formUserPortalEndDate', u.portalEndDate ? mmddyyyyToISO(u.portalEndDate) : '');
        setSystemTimeInputValue('formUserPortalStart', u.portalStartTime || '');
        setSystemTimeInputValue('formUserPortalEnd', u.portalEndTime || '');
        document.getElementById('formCanReports').checked = !!u.canReports;
        document.getElementById('formCanDeleteLogs').checked = !!u.canDeleteLogs;
        document.getElementById('formCanManageUsers').checked = !!u.canManageUsers;
        document.getElementById('formCanAccessSettings').checked = !!u.canAccessSettings;
        if (document.getElementById('formCanFollowups')) document.getElementById('formCanFollowups').checked = (u.canFollowups !== false);

        const hasColor = u.logColor && u.logColor !== 'Default';
        document.getElementById('formEnableCustomColor').checked = hasColor;
        toggleColorPicker(hasColor);
        document.getElementById('formUserLogColor').value = hasColor ? u.logColor : '#9a4e2a';
    } else {
        document.getElementById('editUserIndex').value = '';
        document.getElementById('userModalTitle').textContent = `Create New User Account`;
        document.getElementById('formUsername').value = '';
        document.getElementById('formUsername').readOnly = false;
        document.getElementById('formFullName').value = '';
        if (document.getElementById('formUserEmail')) document.getElementById('formUserEmail').value = '';
        document.getElementById('formUserRole').value = 'Admin';
        if (document.getElementById('formUserPassGroup')) document.getElementById('formUserPassGroup').style.display = 'block';
        if (document.getElementById('formUserPass')) {
            document.getElementById('formUserPass').required = true;
            document.getElementById('formUserPass').value = 'password123';
        }
        if (document.getElementById('userPasswordToolsBox')) document.getElementById('userPasswordToolsBox').classList.add('hidden');
        if (document.getElementById('formUserOverridePass')) document.getElementById('formUserOverridePass').value = '';
        if (document.getElementById('userOtpStatusMsg')) {
            document.getElementById('userOtpStatusMsg').classList.add('hidden');
            document.getElementById('userOtpStatusMsg').textContent = '';
        }
        document.getElementById('formUserDefaultPortal').value = '';
        if (document.getElementById('formUserScheduledPortal')) document.getElementById('formUserScheduledPortal').value = '';
        setSystemDateInputValue('formUserPortalStartDate', '');
        setSystemDateInputValue('formUserPortalEndDate', '');
        setSystemTimeInputValue('formUserPortalStart', '');
        setSystemTimeInputValue('formUserPortalEnd', '');
        document.getElementById('formCanReports').checked = false;
        document.getElementById('formCanDeleteLogs').checked = false;
        document.getElementById('formCanManageUsers').checked = false;
        document.getElementById('formCanAccessSettings').checked = false;
        if (document.getElementById('formCanFollowups')) document.getElementById('formCanFollowups').checked = true;
        document.getElementById('formEnableCustomColor').checked = false;
        toggleColorPicker(false);
        document.getElementById('formUserLogColor').value = '#9a4e2a';
    }
    modal.style.display = 'flex';
}

function closeUserModal() { document.getElementById('userModal').style.display = 'none'; }

function toggleColorPicker(enable) {
    const cp = document.getElementById('formUserLogColor');
    if (cp) { cp.disabled = !enable; cp.style.opacity = enable ? '1' : '0.5'; }
}

async function sendOtpFromSuperadmin() {
    const editIdxStr = document.getElementById('editUserIndex')?.value || '';
    const editIdx = editIdxStr !== '' ? parseInt(editIdxStr, 10) : -1;
    const username = document.getElementById('formUsername')?.value.trim() || '';
    const email = document.getElementById('formUserEmail')?.value.trim() || '';
    const btn = document.getElementById('btnSendUserResetOtp');
    const statusEl = document.getElementById('userOtpStatusMsg');

    const setStatus = (msg, isErr) => {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.className = 'px-2.5 py-1.5 rounded-lg text-[11px] font-semibold ' + (
            isErr
                ? 'bg-rose-950/80 border border-rose-700/70 text-rose-200'
                : 'bg-emerald-950/80 border border-emerald-700/70 text-emerald-200'
        );
        statusEl.classList.remove('hidden');
    };

    if (!username) {
        setStatus('Username is missing.', true);
        return;
    }
    if (!email || !email.includes('@')) {
        setStatus('Please enter a valid email address for this user first.', true);
        return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Sending OTP...'; }
    try {
        if (editIdx >= 0 && AppState.users[editIdx] && String(AppState.users[editIdx].email || '').trim() !== email) {
            AppState.users[editIdx].email = email;
            await saveUsersStorage();
        }
        const usersSheet = (AppState.settings?.integrations?.usersWorksheetName || "Users").trim() || "Users";
        const resp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'requestPasswordOtp', sheet: usersSheet, username })
        }, 12000);
        const data = await resp.json();
        if (!data || !data.ok) {
            setStatus((data && data.error) || 'Failed to send OTP.', true);
            return;
        }
        setStatus(`6-digit OTP sent to ${data.maskedEmail || email} (valid for 10 mins).`, false);
        showToast(`Reset OTP sent to ${data.maskedEmail || email}`);
    } catch (err) {
        setStatus('Network error while sending OTP. Please try again.', true);
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = '📧 Send Reset OTP'; }
    }
}

async function saveUserForm(e) {
    e.preventDefault();
    const username = document.getElementById('formUsername').value.trim();
    const name = document.getElementById('formFullName').value.trim();
    const email = document.getElementById('formUserEmail')?.value.trim() || '';
    const role = document.getElementById('formUserRole').value;
    const passInputVal = document.getElementById('formUserPass')?.value.trim() || '';
    const defaultPortal = document.getElementById('formUserDefaultPortal').value;
    const scheduledPortal = document.getElementById('formUserScheduledPortal')?.value || '';
    const portalStartDate = document.getElementById('formUserPortalStartDate')?.value.trim() || '';
    const portalEndDate = document.getElementById('formUserPortalEndDate')?.value.trim() || '';
    const portalStartTime = document.getElementById('formUserPortalStart').value.trim();
    const portalEndTime = document.getElementById('formUserPortalEnd').value.trim();
    const canReports = document.getElementById('formCanReports').checked;
    const canDeleteLogs = document.getElementById('formCanDeleteLogs').checked;
    const canManageUsers = document.getElementById('formCanManageUsers').checked;
    const canAccessSettings = document.getElementById('formCanAccessSettings').checked;
    const canFollowups = document.getElementById('formCanFollowups') ? !!document.getElementById('formCanFollowups').checked : true;
    const useCustomColor = document.getElementById('formEnableCustomColor').checked;
    const logColor = useCustomColor ? document.getElementById('formUserLogColor').value : 'Default';

    if (!username) {
        showSystemAlert("Validation Error", "Username is required.", "⚠️");
        return;
    }

    const editIdxStr = document.getElementById('editUserIndex').value;
    const editIdx = editIdxStr !== '' ? parseInt(editIdxStr, 10) : -1;
    const overridePass = document.getElementById('formUserOverridePass')?.value || '';
    const existingPass = (editIdx >= 0 && AppState.users[editIdx]) ? '__KEEP__' : '';
    const pass = (editIdx >= 0 && AppState.users[editIdx]) ? (overridePass !== '' ? overridePass : existingPass) : (passInputVal || 'password123');
    const userData = { username, name, email, role, pass, defaultPortal, scheduledPortal, portalStartDate, portalEndDate, portalStartTime, portalEndTime, canReports, canDeleteLogs, canManageUsers, canAccessSettings, canFollowups, logColor };

    const matchedByUsernameIdx = AppState.users.findIndex(
        u => String(u.username || '').trim().toLowerCase() === username.toLowerCase()
    );
    if (editIdx >= 0) {
        const targetIdx = (AppState.users[editIdx] && String(AppState.users[editIdx].username || '').trim().toLowerCase() === username.toLowerCase())
            ? editIdx
            : matchedByUsernameIdx;
        if (targetIdx >= 0 && AppState.users[targetIdx]) {
            AppState.users[targetIdx] = userData;
        } else {
            AppState.users.push(userData);
        }
    } else {
        if (matchedByUsernameIdx !== -1) {
            showSystemAlert("Error", `Username "${username}" already exists.`, "❌");
            return;
        }
        AppState.users.push(userData);
    }

    if (!AppState.settings.userPortalSchedules || typeof AppState.settings.userPortalSchedules !== 'object') {
        AppState.settings.userPortalSchedules = {};
    }
    AppState.settings.userPortalSchedules[username] = {
        defaultPortal,
        scheduledPortal,
        portalStartDate,
        portalEndDate,
        portalStartTime,
        portalEndTime
    };

    const submitBtn = e.target?.querySelector('button[type="submit"]');
    const origSubmitText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving...'; }
    try {
        const usersSaved = await saveUsersStorage();
        if (!usersSaved) {
            showSystemAlert("Cloud Save Failed", "Could not save user changes to Google Sheets. Please check your connection and click Save again.", "⚠️");
            return;
        }
        await saveAllSettingsToCloud(true);
        if (String(userData.username || '').trim().toLowerCase() === String(currentUser.username || '').trim().toLowerCase()) {
            checkScheduledPortalAssignment();
        }
        renderUsersTable();
        closeUserModal();
        showToast("User account saved & synced to Google Sheets.");
    } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origSubmitText || 'Save User'; }
    }
}

async function deleteUserAccount(idx) {
    const target = AppState.users[idx];
    if (String(target.username || '').trim() === String(currentUser.username || '').trim()) {
        showSystemAlert("Action Restricted", "You cannot delete your own active account while logged in.", "⚠️");
        return;
    }
    showSystemConfirm("Delete User", `Are you sure you want to delete user @${target.username}?`, async () => {
        AppState.users.splice(idx, 1);
        await saveUsersStorage();
        renderUsersTable();
        showToast("User account deleted successfully.");
    });
}

function switchMainTab(tabName) {
    if (tabName === 'reports' && !canUserGenerateReports()) { showSystemAlert("Access Denied", "You do not have permission to access the Reports Generator.", "🔒"); return; }
    if (tabName === 'clipboard' && !isResponderClipboardEnabled()) { showSystemAlert("Disabled Feature", "Responder Clipboard is currently turned OFF by the Superadmin.", "🔒"); return; }
    if (tabName === 'followups' && !isFollowupsTabEnabled()) { showSystemAlert("Disabled Feature", "For Follow-ups tab is currently turned OFF by the Superadmin.", "🔒"); return; }
    if (tabName === 'approvals' && !isAdminTL() && !isSuperAdmin()) { showSystemAlert("Access Denied", "You do not have permission to access the For Approval tab.", "🔒"); return; }
    if (tabName === 'directory' && !isAdminTL() && !isSuperAdmin()) { showSystemAlert("Access Denied", "You do not have permission to access the LTO Directory.", "🔒"); return; }
    if (tabName === 'template' && !isAdminTL() && !isSuperAdmin()) { showSystemAlert("Access Denied", "You do not have permission to access the Endorsement Template Builder.", "🔒"); return; }
    if (tabName === 'users' && !canUserManageUsers()) { showSystemAlert("Access Denied", "You do not have permission to manage User Accounts.", "🔒"); return; }
    if (tabName === 'settings' && !canUserAccessSettings()) { showSystemAlert("Access Denied", "You do not have permission to access Superadmin Settings.", "🔒"); return; }

    const offPage = document.getElementById('viewDirectoryOfficials');
    if (offPage) offPage.style.display = 'none';

    document.body.classList.remove('h-screen', 'overflow-hidden', 'lg:h-screen', 'lg:overflow-hidden');
    document.body.classList.add('min-h-screen');

    ['logs', 'followups', 'approvals', 'accomplishment', 'reports', 'workflow', 'clipboard', 'workday', 'directory', 'template', 'users', 'settings'].forEach(t => {
        const view = document.getElementById('view' + t.charAt(0).toUpperCase() + t.slice(1));
        const btn = document.getElementById('tabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
        if (t === tabName) {
            if(view) view.style.display = 'flex';
            if(btn) { btn.classList.add('text-sky-400', 'border-sky-400'); btn.classList.remove('text-slate-400', 'border-transparent'); }
            if(t === 'followups') renderFollowupsView();
            if(t === 'approvals') renderApprovalsTabView();
            if(t === 'directory') renderDirectoryTable();
            if(t === 'template') renderTemplateEditorUI();
            if(t === 'users') renderUsersTable();
            if(t === 'settings') { populateEnhancedSettingsUI(); selectSettingsSection(activeSettingsSection); }
            if(t === 'reports') { syncSharedCloudSettingsQuietly().then(changed => { if (changed) { fetchFromGoogleSheets(); invalidateReportCacheAndRefresh(); } }); loadReportConfigToUI(); populateReportFilterDropdowns(); if (!document.getElementById('repStartDate').value || !document.getElementById('repEndDate').value) { setSystemDateInputValue('repStartDate', '2000-01-01'); setSystemDateInputValue('repEndDate', getTodayISO()); generateReport(); } else generateReport(); }
            if(t === 'accomplishment') { initAccomplishmentTab(); }
            if(t === 'workday') { renderCalcCalendar(); renderSavedOffDatesSummary(); }
        } else {
            if(view) view.style.display = 'none';
            if(btn) { btn.classList.remove('text-sky-400', 'border-sky-400'); btn.classList.add('text-slate-400', 'border-transparent'); }
        }
    });
}

function renderReportLogoPreviews() {
    const c = AppState.settings.reportConfig || {};
    [1, 2, 3].forEach(num => {
        const prevEl = document.getElementById(`logo${num}Preview`);
        if (!prevEl) return;
        const url = c[`logo${num}Url`] || "";
        if (url) {
            prevEl.innerHTML = `
                <img src="${url}" class="h-10 w-auto object-contain bg-white p-1 rounded border border-slate-700" />
                <button type="button" onclick="removeReportLogo(${num})" class="px-2 py-0.5 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold"><svg class="w-3.5 h-3.5 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg> Remove</button>
            `;
        } else {
            prevEl.innerHTML = `<span class="text-[10px] text-slate-500 italic">No logo uploaded</span>`;
        }
    });
}

function handleLogoUpload(event, logoNum) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxH = 140;
            const scale = img.height > maxH ? (maxH / img.height) : 1;
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png', 0.9);
            if (!AppState.settings.reportConfig) AppState.settings.reportConfig = {};
            AppState.settings.reportConfig[`logo${logoNum}Url`] = dataUrl;
            persistLocalSettingsCache();
            renderReportLogoPreviews();
            renderReportHeaderLivePreview();
            saveAllSettingsToCloud(true);
            showToast(`Logo ${logoNum} uploaded and saved to cloud.`);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function removeReportLogo(logoNum) {
    if (!AppState.settings.reportConfig) AppState.settings.reportConfig = {};
    AppState.settings.reportConfig[`logo${logoNum}Url`] = "";
    const fileInput = document.getElementById(`cfgLogo${logoNum}File`);
    if (fileInput) fileInput.value = "";
    persistLocalSettingsCache();
    renderReportLogoPreviews();
    renderReportHeaderLivePreview();
    saveAllSettingsToCloud(true);
    showToast(`Logo ${logoNum} removed.`);
}

function loadReportConfigToUI() {
    const c = AppState.settings.reportConfig || {};
    if(document.getElementById('cfgRepRepublic')) document.getElementById('cfgRepRepublic').value = c.republic || 'Republic of the Philippines';
    if(document.getElementById('cfgRepDept')) document.getElementById('cfgRepDept').value = c.department || 'Department of Transportation';
    if(document.getElementById('cfgRepAgency')) document.getElementById('cfgRepAgency').value = c.agency || 'LAND TRANSPORTATION OFFICE';
    if(document.getElementById('cfgRepOffice')) document.getElementById('cfgRepOffice').value = c.office || 'Central Public Assistance Office (CPAO)';
    if(document.getElementById('cfgLogoAlignment')) document.getElementById('cfgLogoAlignment').value = c.logoAlignment || 'left';
    if(document.getElementById('cfgHeaderTextAlign')) document.getElementById('cfgHeaderTextAlign').value = c.headerTextAlign || 'center';
    if(document.getElementById('cfgHeaderSpacing')) document.getElementById('cfgHeaderSpacing').value = c.headerSpacing || 'standard';
    if(document.getElementById('cfgNotedName')) document.getElementById('cfgNotedName').value = c.notedName || 'MARY MAY M. JACOB';
    if(document.getElementById('cfgNotedDesig')) document.getElementById('cfgNotedDesig').value = c.notedDesig || 'Head, LTO COMMS/CPAO';

    const offX = Number(c.logoOffsetX || 0);
    const offY = Number(c.logoOffsetY || 0);
    const sizePx = Number(c.logoSizePx || 48);
    if (document.getElementById('cfgLogoOffsetX')) document.getElementById('cfgLogoOffsetX').value = String(offX);
    if (document.getElementById('cfgLogoOffsetY')) document.getElementById('cfgLogoOffsetY').value = String(offY);
    if (document.getElementById('cfgLogoSizePx')) document.getElementById('cfgLogoSizePx').value = String(sizePx);
    if (document.getElementById('cfgLogoOffsetXVal')) document.getElementById('cfgLogoOffsetXVal').textContent = `${offX}px`;
    if (document.getElementById('cfgLogoOffsetYVal')) document.getElementById('cfgLogoOffsetYVal').textContent = `${offY}px`;
    if (document.getElementById('cfgLogoSizePxVal')) document.getElementById('cfgLogoSizePxVal').textContent = `${sizePx}px`;

    renderReportLogoPreviews();
    renderReportHeaderLivePreview();
}

function onReportLogoSliderChange() {
    const offX = parseInt(document.getElementById('cfgLogoOffsetX')?.value || '0', 10) || 0;
    const offY = parseInt(document.getElementById('cfgLogoOffsetY')?.value || '0', 10) || 0;
    const sizePx = parseInt(document.getElementById('cfgLogoSizePx')?.value || '48', 10) || 48;
    if (document.getElementById('cfgLogoOffsetXVal')) document.getElementById('cfgLogoOffsetXVal').textContent = `${offX}px`;
    if (document.getElementById('cfgLogoOffsetYVal')) document.getElementById('cfgLogoOffsetYVal').textContent = `${offY}px`;
    if (document.getElementById('cfgLogoSizePxVal')) document.getElementById('cfgLogoSizePxVal').textContent = `${sizePx}px`;
    renderReportHeaderLivePreview();
}

function resetReportLogoPosition() {
    if (document.getElementById('cfgLogoOffsetX')) document.getElementById('cfgLogoOffsetX').value = '0';
    if (document.getElementById('cfgLogoOffsetY')) document.getElementById('cfgLogoOffsetY').value = '0';
    if (document.getElementById('cfgLogoSizePx')) document.getElementById('cfgLogoSizePx').value = '48';
    onReportLogoSliderChange();
}

function renderReportHeaderLivePreview() {
    const box = document.getElementById('reportHeaderLivePreviewBox');
    if (!box) return;
    const baseCfg = AppState.settings.reportConfig || {};
    const draftCfg = {
        ...baseCfg,
        republic: document.getElementById('cfgRepRepublic')?.value.trim() || baseCfg.republic || 'Republic of the Philippines',
        department: document.getElementById('cfgRepDept')?.value.trim() || baseCfg.department || 'Department of Transportation',
        agency: document.getElementById('cfgRepAgency')?.value.trim() || baseCfg.agency || 'LAND TRANSPORTATION OFFICE',
        office: document.getElementById('cfgRepOffice')?.value.trim() || baseCfg.office || 'Central Public Assistance Office (CPAO)',
        logoAlignment: document.getElementById('cfgLogoAlignment')?.value || baseCfg.logoAlignment || 'left',
        headerTextAlign: document.getElementById('cfgHeaderTextAlign')?.value || baseCfg.headerTextAlign || 'center',
        headerSpacing: document.getElementById('cfgHeaderSpacing')?.value || baseCfg.headerSpacing || 'standard',
        logoOffsetX: parseInt(document.getElementById('cfgLogoOffsetX')?.value || '0', 10) || 0,
        logoOffsetY: parseInt(document.getElementById('cfgLogoOffsetY')?.value || '0', 10) || 0,
        logoSizePx: parseInt(document.getElementById('cfgLogoSizePx')?.value || '48', 10) || 48
    };
    box.innerHTML = buildReportPageHeaderHtml(draftCfg, '', '', '', 0, 0, '');
    box.querySelectorAll('.report-header-logo-draggable').forEach(el => {
        el.style.cursor = 'grab';
        el.title = 'Drag to slide logo position';
        el.onpointerdown = (ev) => {
            ev.preventDefault();
            const startX = ev.clientX;
            const startY = ev.clientY;
            const initOffX = parseInt(document.getElementById('cfgLogoOffsetX')?.value || '0', 10) || 0;
            const initOffY = parseInt(document.getElementById('cfgLogoOffsetY')?.value || '0', 10) || 0;
            el.style.cursor = 'grabbing';
            const onMove = (mEv) => {
                const nextX = Math.max(-150, Math.min(240, initOffX + Math.round(mEv.clientX - startX)));
                const nextY = Math.max(-40, Math.min(40, initOffY + Math.round(mEv.clientY - startY)));
                if (document.getElementById('cfgLogoOffsetX')) document.getElementById('cfgLogoOffsetX').value = String(nextX);
                if (document.getElementById('cfgLogoOffsetY')) document.getElementById('cfgLogoOffsetY').value = String(nextY);
                if (document.getElementById('cfgLogoOffsetXVal')) document.getElementById('cfgLogoOffsetXVal').textContent = `${nextX}px`;
                if (document.getElementById('cfgLogoOffsetYVal')) document.getElementById('cfgLogoOffsetYVal').textContent = `${nextY}px`;
                box.querySelectorAll('.report-header-logo-draggable').forEach(node => {
                    node.style.transform = `translate(${nextX}px, ${nextY}px)`;
                });
            };
            const onUp = () => {
                el.style.cursor = 'grab';
                window.removeEventListener('pointermove', onMove);
                window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
        };
    });
}

function saveReportConfig() {
    const prevCfg = AppState.settings.reportConfig || {};
    AppState.settings.reportConfig = {
        ...prevCfg,
        republic: document.getElementById('cfgRepRepublic').value.trim(),
        department: document.getElementById('cfgRepDept').value.trim(),
        agency: document.getElementById('cfgRepAgency').value.trim(),
        office: document.getElementById('cfgRepOffice').value.trim(),
        logo1Url: prevCfg.logo1Url || "",
        logo2Url: prevCfg.logo2Url || "",
        logo3Url: prevCfg.logo3Url || "",
        logoAlignment: document.getElementById('cfgLogoAlignment').value,
        headerTextAlign: document.getElementById('cfgHeaderTextAlign').value,
        headerSpacing: document.getElementById('cfgHeaderSpacing').value,
        logoOffsetX: parseInt(document.getElementById('cfgLogoOffsetX')?.value || '0', 10) || 0,
        logoOffsetY: parseInt(document.getElementById('cfgLogoOffsetY')?.value || '0', 10) || 0,
        logoSizePx: parseInt(document.getElementById('cfgLogoSizePx')?.value || '48', 10) || 48,
        notedName: document.getElementById('cfgNotedName').value.trim(),
        notedDesig: document.getElementById('cfgNotedDesig').value.trim()
    };
    persistLocalSettingsCache();
    saveAllSettingsToCloud(true);
    closeReportConfigModal();
    if (document.getElementById('viewReports')?.style.display !== 'none') {
        generateReport();
    }
    if (document.getElementById('viewAccomplishment')?.style.display !== 'none') {
        generateAccomplishmentReport();
    }
    showToast("Header configuration and logos saved!");
}

function setReportPreset(preset) {
    const now = new Date();
    let start = new Date();
    let end = new Date(now);

    if (preset === 'weekly') {
        const day = now.getDay();
        const diffToMonday = day === 0 ? -6 : 1 - day;
        start = new Date(now); start.setDate(now.getDate() + diffToMonday);
        end = new Date(start); end.setDate(start.getDate() + 6);
    } else if (preset === 'monthly') {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (preset === 'semiannual') {
        const m = now.getMonth();
        if (m < 6) { start = new Date(now.getFullYear(), 0, 1); end = new Date(now.getFullYear(), 5, 30); }
        else { start = new Date(now.getFullYear(), 6, 1); end = new Date(now.getFullYear(), 11, 31); }
    } else if (preset === 'annual') {
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31);
    }

    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setSystemDateInputValue('repStartDate', fmt(start));
    setSystemDateInputValue('repEndDate', fmt(end));
    generateReport();
}

function resolveBarFillHex(barColorClass) {
    if (String(barColorClass).includes("teal")) return "#0d9488";
    if (String(barColorClass).includes("emerald")) return "#059669";
    if (String(barColorClass).includes("amber")) return "#d97706";
    return "#2563eb";
}

function buildReportPageHeaderHtml(cfg, startISO, endISO, overallEfficiency, resolvedCount, totalReceived, pageSubtitle = "") {
    const logo1 = cfg.logo1Url && cfg.logo1Url.trim() !== '' ? cfg.logo1Url : '';
    const logo2 = cfg.logo2Url && cfg.logo2Url.trim() !== '' ? cfg.logo2Url : '';
    const logo3 = cfg.logo3Url && cfg.logo3Url.trim() !== '' ? cfg.logo3Url : '';
    const orderedLogos = [logo1, logo2, logo3].filter(Boolean);

    const logoAlignment = cfg.logoAlignment || 'left';
    const textAlign = cfg.headerTextAlign || 'center';
    const spacing = cfg.headerSpacing || 'standard';

    const textAlignClass = textAlign === 'left' ? 'text-left' : (textAlign === 'right' ? 'text-right' : 'text-center');
    const padClass = spacing === 'compact' ? 'pb-2' : (spacing === 'spacious' ? 'pb-5' : 'pb-3');

    const textBlockHtml = `
        <div class="${textAlignClass} space-y-0.5 flex-1">
            <p class="text-[10px] font-bold tracking-widest text-slate-600 uppercase">${escapeHtml(cfg.republic || 'Republic of the Philippines')}</p>
            <p class="text-[10.5px] font-bold tracking-wider text-slate-700 uppercase">${escapeHtml(cfg.department || 'Department of Transportation')}</p>
            <h3 class="font-extrabold text-sm text-slate-900 tracking-tight uppercase">${escapeHtml(cfg.agency || 'LAND TRANSPORTATION OFFICE')}</h3>
            <h4 class="font-bold text-xs text-blue-900 uppercase">${escapeHtml(cfg.office || 'Central Public Assistance Office (CPAO)')}</h4>
        </div>
    `;

    let headerContentBlock = textBlockHtml;

    const logoOffsetX = Number(cfg.logoOffsetX || 0);
    const logoOffsetY = Number(cfg.logoOffsetY || 0);
    const logoSizePx = Math.max(24, Math.min(120, Number(cfg.logoSizePx || 48)));
    const logoTransformStyle = `transform: translate(${logoOffsetX}px, ${logoOffsetY}px); position: relative; z-index: 2;`;
    const logoImgStyle = `height: ${logoSizePx}px; width: auto;`;

    if (orderedLogos.length > 0) {
        if (logoAlignment === 'sides') {
            const leftLogoHtml = logo1
                ? `<div class="report-header-logo-draggable flex items-center shrink-0" style="${logoTransformStyle}"><img src="${logo1}" style="${logoImgStyle}" class="object-contain shrink-0" /></div>`
                : `<div class="w-12 shrink-0"></div>`;
            const rightLogos = [logo2, logo3].filter(Boolean);
            const rightLogosHtml = rightLogos.length > 0
                ? `<div class="report-header-logo-draggable flex items-center gap-2 shrink-0" style="${logoTransformStyle}">${rightLogos.map(u => `<img src="${u}" style="${logoImgStyle}" class="object-contain" />`).join('')}</div>`
                : `<div class="w-12 shrink-0"></div>`;
            headerContentBlock = `
                <div class="flex items-center justify-between gap-4 mb-1">
                    ${leftLogoHtml}
                    ${textBlockHtml}
                    ${rightLogosHtml}
                </div>
            `;
        } else if (logoAlignment === 'right') {
            headerContentBlock = `
                <div class="flex items-center justify-between gap-4 mb-1">
                    ${textBlockHtml}
                    <div class="report-header-logo-draggable flex items-center gap-2 shrink-0" style="${logoTransformStyle}">${orderedLogos.map(url => `<img src="${url}" style="${logoImgStyle}" class="object-contain" />`).join('')}</div>
                </div>
            `;
        } else {
            headerContentBlock = `
                <div class="flex items-center justify-start gap-4 mb-1">
                    <div class="report-header-logo-draggable flex items-center gap-2 shrink-0" style="${logoTransformStyle}">${orderedLogos.map(url => `<img src="${url}" style="${logoImgStyle}" class="object-contain" />`).join('')}</div>
                    ${textBlockHtml}
                </div>
            `;
        }
    }

    const metaRowHtml = (startISO && endISO) ? `
        <div class="flex justify-between items-center text-[11px] text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-300">
            <div>
                <span class="font-bold uppercase text-slate-500 text-[9.5px] block">Period Covered:</span>
                <span class="font-mono font-bold text-slate-900">${isoToMMDDYYYY(startISO)} — ${isoToMMDDYYYY(endISO)}</span>
            </div>
            ${pageSubtitle ? `<div class="text-center font-extrabold uppercase text-[10.5px] text-slate-800 tracking-wide">${escapeHtml(pageSubtitle)}</div>` : ''}
            <div class="text-right">
                <span class="font-bold uppercase text-slate-500 text-[9.5px] block">Resolution Rate:</span>
                <span class="font-mono font-extrabold text-blue-900">${overallEfficiency}% (${resolvedCount}/${totalReceived})</span>
            </div>
        </div>
    ` : '';

    return `
        <div class="space-y-3">
            <div class="border-b-2 border-slate-800 ${padClass}">${headerContentBlock}</div>
            ${metaRowHtml}
        </div>
    `;
}

function populateReportFilterDropdowns() {
    ensureCategoryGroupsInitialized();
    const grpSel = document.getElementById('repFilterCategoryGroup');
    const catSel = document.getElementById('repFilterCategory');
    const platSel = document.getElementById('repFilterPlatform');

    if (grpSel) {
        const curGrp = grpSel.value;
        grpSel.innerHTML = '<option value="">All Concern Category Groups</option>';
        CATEGORY_GROUPS.forEach(grp => {
            const opt = document.createElement('option');
            opt.value = grp;
            opt.textContent = grp;
            grpSel.appendChild(opt);
        });
        if (curGrp) grpSel.value = curGrp;
    }

    if (catSel) {
        const curCat = catSel.value;
        catSel.innerHTML = '<option value="">All Categories</option>';
        CATEGORY_GROUPS.forEach(grp => {
            const items = AppState.settings.categoryGroups[grp] || [];
            if (items.length > 0) {
                const og = document.createElement('optgroup');
                og.label = grp;
                items.forEach(c => {
                    const opt = document.createElement('option');
                    opt.value = c;
                    opt.textContent = c;
                    og.appendChild(opt);
                });
                catSel.appendChild(og);
            }
        });
        if (curCat) catSel.value = curCat;
    }

    if (platSel) {
        const curPlat = platSel.value;
        platSel.innerHTML = '<option value="">All Platforms</option>';
        const platNames = [];
        const seenPlatUpper = new Set();
        (AppState.settings.platforms || []).forEach(p => {
            const name = String(typeof p === 'string' ? p : (p && p.name) || '').trim();
            const upper = name.toUpperCase();
            if (name && isValidPortalColumnName(name) && !seenPlatUpper.has(upper)) {
                seenPlatUpper.add(upper);
                platNames.push(name);
            }
        });
        if (platNames.some(n => /^ARTA\s*[-–—]\s*.+$/i.test(n)) && !seenPlatUpper.has('ARTA')) {
            seenPlatUpper.add('ARTA');
            platNames.push('ARTA');
        }
        platNames.forEach(name => {
            const opt = document.createElement('option');
            opt.value = name;
            opt.textContent = name;
            platSel.appendChild(opt);
        });
        if (curPlat && platNames.some(n => n.toUpperCase() === curPlat.toUpperCase())) {
            platSel.value = curPlat;
        }
    }
}

function buildSvgPieChartMarkup(segments, centerLabelTop, centerLabelBottom, sizePx = 176) {
    const cx = 100;
    const cy = 100;
    const r = 82;
    const innerR = 44;

    if (!segments.length) return '';

    if (segments.length === 1) {
        const s = segments[0];
        return `
            <svg viewBox="0 0 200 200" width="${sizePx}" height="${sizePx}" style="display:block;overflow:visible;">
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.color}" stroke="#ffffff" stroke-width="2" />
                <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="#ffffff" />
                <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${escapeHtml(String(centerLabelTop))}</text>
                <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#64748b">${escapeHtml(String(centerLabelBottom))}</text>
            </svg>
        `;
    }

    let startAngle = -Math.PI / 2;
    const paths = segments.map((s) => {
        const sliceAngle = (s.fraction) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;
        const x1 = cx + r * Math.cos(startAngle);
        const y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle);
        const y2 = cy + r * Math.sin(endAngle);
        const largeArc = sliceAngle > Math.PI ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
        startAngle = endAngle;
        return `<path d="${d}" fill="${s.color}" stroke="#ffffff" stroke-width="1.75"><title>${escapeHtml(s.label)}: ${s.value} (${s.pct}%)</title></path>`;
    }).join('');

    return `
        <svg viewBox="0 0 200 200" width="${sizePx}" height="${sizePx}" style="display:block;overflow:visible;">
            ${paths}
            <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="#ffffff" />
            <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${escapeHtml(String(centerLabelTop))}</text>
            <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#64748b">${escapeHtml(String(centerLabelBottom))}</text>
        </svg>
    `;
}

function buildPortalCategoryPieChartHtml(topConcernsList, totalCount) {
    const palette = ["#1d4ed8", "#0d9488", "#d97706", "#059669", "#4f46e5", "#0284c7", "#b45309", "#0f766e", "#2563eb", "#475569"];
    const items = Array.isArray(topConcernsList) ? topConcernsList.slice(0, 10) : [];
    const sumTop10 = items.reduce((acc, item) => acc + item.count, 0);

    if (!items.length || sumTop10 <= 0) {
        return `<p class="text-xs text-slate-500 italic py-4">No concern/issue data available for the selected filters.</p>`;
    }

    const segments = items.map((item, idx) => {
        const fraction = item.count / sumTop10;
        const pct = (fraction * 100).toFixed(1);
        return {
            label: item.concern,
            concern: item.concern,
            value: item.count,
            count: item.count,
            fraction,
            pct,
            shareOfTop10: pct,
            shareOfPeriod: totalCount > 0 ? ((item.count / totalCount) * 100).toFixed(1) : "0.0",
            color: palette[idx % palette.length]
        };
    });

    const centerSub = totalCount > sumTop10 ? `TOP ${items.length} OF ${totalCount}` : `TOP ${items.length}`;
    const svgPie = buildSvgPieChartMarkup(segments, sumTop10, centerSub, 168);
    const legendHtml = segments.map((s, idx) => `
        <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 text-[11px] leading-snug">
            <div class="flex items-center gap-2 min-w-0">
                <span class="w-3 h-3 rounded-sm shrink-0" style="background:${s.color};"></span>
                <span class="font-semibold text-slate-900 whitespace-normal leading-snug py-0.5" title="${escapeHtml(s.concern)}">${idx + 1}. ${escapeHtml(s.concern)}</span>
            </div>
            <span class="font-mono font-bold text-slate-800 shrink-0">${s.count} (${s.shareOfTop10}%)</span>
        </div>
    `).join("");

    return `
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div class="md:col-span-5 flex flex-col items-center justify-center py-2">
                ${svgPie}
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1.5">Top ${items.length} Concerns (${sumTop10} of ${totalCount} total)</span>
            </div>
            <div class="md:col-span-7 space-y-0.5">
                ${legendHtml}
            </div>
        </div>
    `;
}

function resolveEndorsedRegionLabel(ticket) {
    const actionStr = String(ticket?.actionTaken || "");
    const combined = actionStr.toLowerCase();

    const formatOfficeCode = (officeStr, codeStr) => {
        const o = String(officeStr || "").trim();
        const c = String(codeStr || "").trim();
        if (!o) return c;
        if (!c) return o;
        const esc = c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp(`\\(${esc}\\)$`, 'i').test(o) || new RegExp(`\\b${esc}\\b`, 'i').test(o)) {
            return o;
        }
        return `${o} (${c})`;
    };

    for (const d of (AppState.directory || [])) {
        const code = String(d.code || "").trim().toLowerCase();
        const office = String(d.office || "").trim().toLowerCase();
        if (code && new RegExp(`\\b${code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(combined)) {
            return formatOfficeCode(d.office, d.code);
        }
        if (office && combined.includes(office)) {
            return formatOfficeCode(d.office, d.code);
        }
    }

    if (/\bncr\b|national\s+capital\s+region/i.test(combined)) {
        return "National Capital Region (NCR)";
    }
    if (/\bcar\b|cordillera\s+administrative\s+region/i.test(combined)) {
        return "Cordillera Administrative Region (CAR)";
    }
    if (/\bmimaropa\b/i.test(combined)) {
        return "Regional Office IV-B (MIMAROPA)";
    }
    if (/\bcaraga\b/i.test(combined)) {
        return "Regional Office XIII (CARAGA)";
    }
    if (/\bnir\b|negros\s+island\s+region/i.test(combined)) {
        return "Negros Island Region (NIR)";
    }

    const regMatch = combined.match(/region\s*(4-?a|4-?b|iv-?a|iv-?b|xiii|caraga|ncr|nir|[0-9]{1,2})/i);
    if (regMatch) {
        return `Regional Office ${regMatch[1].toUpperCase()}`;
    }

    return "";
}

function resolveEndorsedCoOfficeLabel(ticket) {
    const actionStr = String(ticket?.actionTaken || "");
    const combinedRaw = actionStr.trim();
    const combined = combinedRaw.toLowerCase();

    if (!combined.includes("endorse")) return "";
    if (resolveEndorsedRegionLabel(ticket)) return "";

    const coKnownMap = [
        { pattern: /\boasec\b|assistant\s+secretary/i, label: "OASEC" },
        { pattern: /\boed\b|executive\s+director/i, label: "OED" },
        { pattern: /\badmin\b|administrative\s+division/i, label: "Admin" },
        { pattern: /\bplate\s+unit\b/i, label: "Plate Unit" },
        { pattern: /\bpmp\b|courier\s+hub/i, label: "PMP/Courier Hub" },
        { pattern: /\bhr\b|human\s+resource/i, label: "HR" },
        { pattern: /\bgss\b/i, label: "GSS" },
        { pattern: /\bgbmu\b/i, label: "GBMU" },
        { pattern: /\bproperty\s+section\b/i, label: "Property Section" },
        { pattern: /\bfinance\s+division\b|\bfinance\b/i, label: "Finance Division" },
        { pattern: /\bmanagement\s+division\b/i, label: "Management Division" },
        { pattern: /\bles\b|law\s+enforcement\s+service/i, label: "Law Enforcement Service (LES)" },
        { pattern: /\bfed\b/i, label: "FED" },
        { pattern: /\biid\b|intelligence\s+and\s+investigation/i, label: "Intelligence and Investigation Division (IID)" },
        { pattern: /\btsd\b/i, label: "TSD" },
        { pattern: /\btas\b|traffic\s+adjudication\s+service/i, label: "Traffic Adjudication Service (TAS)" },
        { pattern: /\bmid\b|management\s+information\s+division/i, label: "Management Information Division (MID)" },
        { pattern: /\bclient\s+care\b/i, label: "Client Care" },
        { pattern: /\btechnical\s+support\s+section\b/i, label: "Technical Support Section" },
        { pattern: /\bops\b/i, label: "OPS" },
        { pattern: /\bregistration\s+section\b/i, label: "Registration Section" },
        { pattern: /\blicensing\s+section\b/i, label: "Licensing Section" },
        { pattern: /\btechnical\s+evaluation\s+section\b/i, label: "Technical Evaluation Section" },
        { pattern: /\bc3\b/i, label: "C3" }
    ];

    for (const entry of coKnownMap) {
        if (entry.pattern.test(combinedRaw)) {
            return entry.label;
        }
    }

    return "";
}

function getAllOfficersFromSuperadminSettings() {
    const officers = [];
    const seen = new Set();

    const addOfficer = (name, designation) => {
        const cleanName = String(name || "").trim().toUpperCase();
        const cleanDesig = String(designation || "").trim();
        if (!cleanName) return;
        const key = `${cleanName}|${cleanDesig.toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        officers.push({ name: cleanName, designation: cleanDesig || "Officer" });
    };

    (AppState.users || []).forEach(u => {
        const display = u.name || u.username || "";
        const roleLabel = u.designation || u.position || (u.role ? `${u.role} Officer` : "CPAO Officer");
        addOfficer(display, roleLabel);
    });

    (AppState.settings?.reportSignatories || []).forEach(s => {
        addOfficer(s.name, s.designation);
    });

    (REPORT_SIGNATORIES || []).forEach(s => {
        addOfficer(s.name, s.designation);
    });

    return officers;
}

function populateReportPreparedByDropdown() {
    const sel = document.getElementById('repPreparedBySelect');
    const sel2 = document.getElementById('repPreparedBySelect2');
    const officers = getAllOfficersFromSuperadminSettings();
    const currentOpName = String(currentUser.name || currentUser.username || "").trim().toUpperCase();

    if (sel) {
        const prevVal = sel.value;
        sel.innerHTML = officers.map((off, idx) =>
            `<option value="${idx}">${escapeHtml(off.name)} — ${escapeHtml(off.designation)}</option>`
        ).join("");
        if (prevVal !== "" && officers[parseInt(prevVal, 10)]) {
            sel.value = prevVal;
        } else {
            const matchIdx = officers.findIndex(o => o.name === currentOpName);
            sel.value = matchIdx >= 0 ? String(matchIdx) : "0";
        }
    }

    if (sel2) {
        const prevVal2 = sel2.value;
        sel2.innerHTML = `<option value="">None (Single Prepared By)</option>` + officers.map((off, idx) =>
            `<option value="${idx}">${escapeHtml(off.name)} — ${escapeHtml(off.designation)}</option>`
        ).join("");
        if (prevVal2 !== "" && officers[parseInt(prevVal2, 10)]) {
            sel2.value = prevVal2;
        } else {
            sel2.value = "";
        }
    }
}

function getSelectedPreparedBySignatories() {
    const sel = document.getElementById('repPreparedBySelect');
    const sel2 = document.getElementById('repPreparedBySelect2');
    const officers = getAllOfficersFromSuperadminSettings();
    if (!officers.length) {
        return [{
            name: String(currentUser.name || "ADMIN").toUpperCase(),
            designation: "Public Relations Officer I"
        }];
    }
    const idx1 = sel ? parseInt(sel.value, 10) : 0;
    const list = [officers[idx1] || officers[0]];
    if (sel2 && sel2.value !== "") {
        const idx2 = parseInt(sel2.value, 10);
        if (!isNaN(idx2) && officers[idx2]) {
            list.push(officers[idx2]);
        }
    }
    return list;
}

function getSavedPortalsList() {
    const saved = [];
    (AppState.settings?.platforms || []).forEach(p => {
        const rawName = typeof p === 'string' ? p : (p && p.name);
        const cleanName = String(rawName || '').trim().toUpperCase();
        if (cleanName && isValidPortalColumnName(cleanName) && !saved.includes(cleanName)) {
            saved.push(cleanName);
        }
    });
    return saved;
}

function buildPortalDistributionChartsHtml(portalStatusRows) {
    const palette = ["#1d4ed8", "#0d9488", "#d97706", "#059669", "#4f46e5", "#0284c7", "#b45309", "#0f766e", "#2563eb", "#475569"];
    const savedPortalRows = Array.isArray(portalStatusRows) ? portalStatusRows : [];
    const totalSavedPortalCount = savedPortalRows.reduce((sum, r) => sum + (Number(r.ack) || 0), 0);
    const activeRows = savedPortalRows.filter(r => (Number(r.ack) || 0) > 0);

    if (!activeRows.length || totalSavedPortalCount <= 0) {
        return `<p class="text-xs text-slate-500 italic py-3">No saved portal distribution data available for the selected filters.</p>`;
    }

    const pieSegments = activeRows.map((r, i) => {
        const ackVal = Number(r.ack) || 0;
        const fraction = ackVal / totalSavedPortalCount;
        const pct = (fraction * 100).toFixed(1);
        const color = palette[i % palette.length];
        return {
            label: r.portal,
            portal: r.portal,
            value: ackVal,
            ack: ackVal,
            fraction,
            pct,
            color
        };
    });

    const svgPie = buildSvgPieChartMarkup(pieSegments, totalSavedPortalCount, "TOTAL LOGS", 162);

    const maxAck = Math.max(1, ...activeRows.map(r => Number(r.ack) || 0));
    const barRowsHtml = activeRows.map((r, i) => {
        const ackVal = Number(r.ack) || 0;
        const widthPct = ((ackVal / maxAck) * 100).toFixed(1);
        const sharePct = totalSavedPortalCount > 0 ? ((ackVal / totalSavedPortalCount) * 100).toFixed(1) : "0.0";
        const color = palette[i % palette.length];
        return `
            <div class="report-bar-row">
                <div class="report-bar-label">${escapeHtml(r.portal)}</div>
                <div class="report-bar-track"><div class="report-bar-fill" style="width:${widthPct}%;background:${color};"></div></div>
                <div class="report-bar-value">${ackVal} (${sharePct}%)</div>
            </div>
        `;
    }).join("");

    const pieLegendHtml = pieSegments.map(s => `
        <div class="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 text-[11px] leading-snug">
            <div class="flex items-center gap-2 min-w-0">
                <span class="w-3 h-3 rounded-sm shrink-0" style="background:${s.color};"></span>
                <span class="font-semibold text-slate-900 whitespace-normal leading-snug py-0.5">${escapeHtml(s.portal)}</span>
            </div>
            <span class="font-mono font-bold text-slate-800 shrink-0">${s.ack} (${s.pct}%)</span>
        </div>
    `).join("");

    return `
        <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div class="md:col-span-5 flex flex-col items-center justify-center py-1">
                    ${svgPie}
                    <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1">Portal Share (${totalSavedPortalCount} logs)</span>
                </div>
                <div class="md:col-span-7 space-y-0.5">${pieLegendHtml}</div>
            </div>
            <div class="pt-2 border-t border-slate-200">
                <p class="text-[10px] font-extrabold uppercase tracking-wider text-slate-700 mb-2">Portal Distribution Bar Chart</p>
                ${barRowsHtml}
            </div>
        </div>
    `;
}

function isTicketNumberOrId(val) {
    const clean = String(val || "").trim();
    if (!clean) return false;
    if (/^\d+$/.test(clean)) return true;
    if (/^[A-Za-z]{1,12}\d{3,}[A-Za-z0-9]*$/i.test(clean)) return true;
    if (/^[A-Za-z0-9]{2,12}[-_]\d{4,}(?:[-_][A-Za-z0-9]+)*$/i.test(clean)) return true;
    if (/^(CPAO|IMKC|CDMPAO|ATS|LTO[-_ ]?MAILBOX|LTO[-_ ]?MAIL|ARTA|8888|PACE|CCB)[-_ ]?\d+/i.test(clean)) return true;
    return false;
}

function isStrictTicketOrIdValue(val) {
    const clean = String(val || "").trim();
    if (!clean) return true;
    if (isTicketNumberOrId(clean)) return true;
    return false;
}

function isTicketTypeLabel(val, ticketList = []) {
    const clean = String(val || "").trim().toLowerCase();
    if (!clean) return false;
    if (clean === "type of ticket" || clean === "ticket type" || clean === "classification") return true;

    const knownTypes = new Set([
        "simple (request for information, feedback, etc.)",
        "complex (needs verification)",
        "highly technical (endorsement)",
        "simple",
        "complex",
        "highly technical",
        "inquiry",
        "complaint",
        "request",
        "commendation",
        "follow up",
        "follow-up",
        "feedback",
        ...(AppState.settings?.ticketTypes || []).map(x => String(x || "").trim().toLowerCase()),
        ...ticketList.map(t => String(t?.ticketType || "").trim().toLowerCase())
    ]);
    return knownTypes.has(clean);
}

function isValidPortalColumnName(val) {
    const clean = String(val || "").trim().toUpperCase();
    if (!clean) return false;
    if (/^ADMIN\s*\d+$/i.test(clean)) return false;
    if (clean === "UNSPECIFIED" || clean === "NONE" || clean === "N/A") return false;
    const isConfiguredPortal = (AppState.settings?.platforms || []).some(p => {
        const pName = String(typeof p === "string" ? p : (p && p.name) || "").trim().toUpperCase();
        return pName === clean;
    });
    if (isConfiguredPortal) return true;
    if (isTicketNumberOrId(clean)) return false;
    if (/^(CPAO|IMKC|CDMPAO|ATS|LTO\s*MAILBOX|LTO\s*MAIL|ARTA|8888|PACE|CCB)[-_ ]?\d+/i.test(clean)) return false;
    if (/^[A-Z0-9]{2,12}-\d{2,8}(?:-\d+)+$/i.test(clean)) return false;
    if (/^[A-Z]{2,10}-\d{2,}/i.test(clean)) return false;
    if (isTicketTypeLabel(clean)) return false;
    return true;
}

function isArtaSubPlatform(upperPlatName) {
    const u = String(upperPlatName || "").trim().toUpperCase();
    return /^ARTA\s*[-–—]\s*.+$/i.test(u);
}

function getReportPortalKey(upperPlatName, filterPlatUpper) {
    const u = String(upperPlatName || "").trim().toUpperCase();
    if (!u) return "UNSPECIFIED";
    // When All Platforms is selected, roll up ARTA sub-categories (e.g. ARTA - CART, ARTA - NOTICE, ARTA - ACKNOWLEDGEMENT) into ARTA
    if (!filterPlatUpper && (u === "ARTA" || isArtaSubPlatform(u))) {
        return "ARTA";
    }
    return u;
}

function matchesReportPlatformFilter(upperPlatName, filterPlatUpper) {
    if (!filterPlatUpper) return true;
    const u = String(upperPlatName || "").trim().toUpperCase();
    const f = String(filterPlatUpper || "").trim().toUpperCase();
    if (f === "ARTA") {
        return u === "ARTA" || isArtaSubPlatform(u);
    }
    return u === f;
}

let reportGenerationSeq = 0;

async function generateReport() {
    if (!canUserGenerateReports()) return;
    const mySeq = ++reportGenerationSeq;
    setReportPreviewEditState(false);
    ensureCategoryGroupsInitialized();
    populateReportFilterDropdowns();

    const rc = getReportColumnsConfig();
    const rawStart = document.getElementById('repStartDate')?.value || '';
    const rawEnd = document.getElementById('repEndDate')?.value || '';
    const startISO = rawStart ? mmddyyyyToISO(rawStart) : '';
    const endISO = rawEnd ? mmddyyyyToISO(rawEnd) : '';
    populateReportPreparedByDropdown();
    const filterGroup = document.getElementById('repFilterCategoryGroup')?.value || '';
    const filterCat = document.getElementById('repFilterCategory')?.value || '';
    const filterPlat = document.getElementById('repFilterPlatform')?.value || '';
    const filterPlatUpper = filterPlat ? filterPlat.trim().toUpperCase() : '';

    // Precompute canonical category & group lookups in O(1)
    const configuredCategoryMap = new Map();
    const configuredGroupMap = new Map();
    const allConcernNamesSet = new Set();

    CATEGORY_GROUPS.forEach(grp => {
        const items = AppState.settings.categoryGroups[grp] || [];
        items.forEach(c => {
            const clean = String(c || '').trim();
            if (!clean || isTicketNumberOrId(clean)) return;
            const lower = clean.toLowerCase();
            configuredCategoryMap.set(lower, clean);
            configuredGroupMap.set(lower, grp);
            allConcernNamesSet.add(clean);
        });
    });

    const getGroupFast = (catLabel) => {
        const lower = String(catLabel || '').trim().toLowerCase();
        if (!lower) return "Other concerns";
        return configuredGroupMap.get(lower) || getGroupForCategory(catLabel);
    };

    const normalizeCategoryLabel = (rawCat) => {
        const clean = String(rawCat || '').trim();
        if (!clean) return "Uncategorized / Other";
        const matched = configuredCategoryMap.get(clean.toLowerCase());
        if (matched) return matched;
        if (isTicketNumberOrId(clean) || isTicketTypeLabel(clean, AppState.tickets || [])) {
            return "Uncategorized / Other";
        }
        return clean;
    };

    const rawSavedPortalsList = getSavedPortalsList();
    const savedPortalsList = Array.from(new Set(rawSavedPortalsList.map(p => getReportPortalKey(p, filterPlatUpper))));
    const activePortalsSet = new Set(savedPortalsList);
    const platformDisplayMap = {};
    savedPortalsList.forEach(p => { platformDisplayMap[p] = p; });

    // Phase 3A + Client Range Cache: Fast hybrid summary fetch (_MonthlySummary + instant filter switching)
    let summaryBuckets = null;
    let allTickets = Array.isArray(AppState.tickets) ? AppState.tickets : [];
    const activeTabName = typeof getActiveLogsWorksheetName === 'function' ? String(getActiveLogsWorksheetName() || '').trim() : '';
    const isSingleLoadedMonth = /^\d{4}-\d{2}$/.test(activeTabName)
        && Array.isArray(allTickets) && allTickets.length > 0
        && startISO && endISO
        && startISO.slice(0, 7) === activeTabName
        && endISO.slice(0, 7) === activeTabName;
    const rptRangeKey = `${startISO}|${endISO}|${getActiveSettingsAppsScriptUrl()}`;
    if (!window.__ltoReportSummaryCache) window.__ltoReportSummaryCache = { key: '', ts: 0, buckets: null };
    const cachedRpt = window.__ltoReportSummaryCache;
    if (isSingleLoadedMonth) {
        summaryBuckets = null;
    } else if (cachedRpt.key === rptRangeKey && Array.isArray(cachedRpt.buckets) && (Date.now() - cachedRpt.ts) < 30000) {
        summaryBuckets = cachedRpt.buckets;
    } else if ((isAutoMonthlyTabsEnabled() || (startISO && endISO)) && navigator.onLine !== false) {
        try {
            const previewEl = document.getElementById('reportPreviewDocument');
            if (previewEl && !previewEl.innerHTML.trim()) {
                previewEl.innerHTML = `<div class="p-8 text-center text-slate-500 text-xs font-semibold">🔄 Consolidating report from monthly summaries...</div>`;
            }
            const sumUrl = `${getActiveSettingsAppsScriptUrl()}?action=getConsolidatedReport&from=${encodeURIComponent(startISO)}&to=${encodeURIComponent(endISO)}&t=${Date.now()}`;
            const sumResp = await fetchWithTimeout(sumUrl, { method: 'GET' }, 20000);
            if (mySeq !== reportGenerationSeq) return;
            if (sumResp.ok) {
                const sumData = await sumResp.json();
                if (mySeq !== reportGenerationSeq) return;
                if (sumData && sumData.success && Array.isArray(sumData.buckets)) {
                    summaryBuckets = sumData.buckets;
                    window.__ltoReportSummaryCache = { key: rptRangeKey, ts: Date.now(), buckets: summaryBuckets };
                }
            }
        } catch (e) {}

        if (!summaryBuckets) {
            try {
                const rangeUrl = `${getActiveSettingsAppsScriptUrl()}?action=getLogsRange&from=${encodeURIComponent(startISO)}&to=${encodeURIComponent(endISO)}&t=${Date.now()}`;
                const rangeResp = await fetchWithTimeout(rangeUrl, { method: 'GET' }, 20000);
                if (mySeq !== reportGenerationSeq) return;
                if (rangeResp.ok) {
                    const rangeData = await rangeResp.json();
                    if (mySeq !== reportGenerationSeq) return;
                    if (Array.isArray(rangeData)) {
                        const cloudRangeTickets = rangeData
                            .filter(item => !String(item.rowIndex || item['#'] || '').toUpperCase().startsWith('DATE:'))
                            .map((item, idx) => normalizeTicketObject(item, idx));
                        const mergedMap = new Map();
                        cloudRangeTickets.forEach(item => {
                            const k = `${String(item.referralNo || '').trim().toLowerCase()}|${formatCleanDate(item.dateReceived)}`;
                            mergedMap.set(k, item);
                        });
                        (AppState.tickets || []).forEach(item => {
                            const k = `${String(item.referralNo || '').trim().toLowerCase()}|${formatCleanDate(item.dateReceived)}`;
                            if (!mergedMap.has(k)) mergedMap.set(k, item);
                        });
                        allTickets = Array.from(mergedMap.values());
                    }
                }
            } catch (e) {}
        }
    }
    if (mySeq !== reportGenerationSeq) return;

    const periodAllLogs = [];
    const filtered = [];

    const pushEnrichedEntry = (rawCat, rawPlat, rawAction, countVal, closedVal, inquiryVal, complaintVal) => {
        const cnt = Number(countVal || 0);
        if (cnt <= 0) return;
        const aliasedCat = resolveSettingRenameAlias('categories', rawCat);
        const aliasedPlat = resolveSettingRenameAlias('platforms', rawPlat);
        const aliasedAction = resolveSettingRenameAlias('actionsTaken', rawAction);
        const normCat = normalizeCategoryLabel(aliasedCat);
        const catGroup = getGroupFast(normCat);
        const cleanPlat = String(aliasedPlat || '').trim();
        const candidateUpperPlat = cleanPlat ? cleanPlat.toUpperCase() : "UNSPECIFIED";
        const validatedUpperPlat = (candidateUpperPlat === "UNSPECIFIED" || isValidPortalColumnName(candidateUpperPlat))
            ? candidateUpperPlat
            : "UNSPECIFIED";
        const upperPlat = getReportPortalKey(validatedUpperPlat, filterPlatUpper);

        if (upperPlat !== "UNSPECIFIED") activePortalsSet.add(upperPlat);
        if (!platformDisplayMap[upperPlat]) {
            platformDisplayMap[upperPlat] = upperPlat === "UNSPECIFIED" ? "UNSPECIFIED" : (cleanPlat.toUpperCase() || "UNSPECIFIED");
        }
        if (!isStrictTicketOrIdValue(normCat)) allConcernNamesSet.add(normCat);

        const enriched = {
            normCat,
            catGroup,
            upperPlat,
            actionTaken: String(aliasedAction || '').trim(),
            count: cnt,
            closedCount: Number(closedVal || 0),
            inquiryCount: Number(inquiryVal || 0),
            complaintCount: Number(complaintVal || 0)
        };
        periodAllLogs.push(enriched);

        if (filterGroup && catGroup !== filterGroup) return;
        if (filterCat && normCat !== filterCat) return;
        if (filterPlatUpper && !matchesReportPlatformFilter(upperPlat, filterPlatUpper)) return;
        filtered.push(enriched);
    };

    const bucketsHaveAction = !!(summaryBuckets && summaryBuckets.some(bk => typeof bk.actionTaken === 'string'));
    if (summaryBuckets) {
        for (let b = 0; b < summaryBuckets.length; b++) {
            const bk = summaryBuckets[b];
            pushEnrichedEntry(bk.category, bk.platform, bk.actionTaken || '', bk.total, bk.closed, bk.inquiry || 0, bk.complaint || 0);
        }
        // Include any unsynced offline queued adds in the date range
        const pendingAdds = (loadPendingSyncQueue() || []).filter(q => !q.isEditing && q.ticketObj);
        for (let p = 0; p < pendingAdds.length; p++) {
            const t = pendingAdds[p].ticketObj;
            const cleanDate = formatCleanDate(t.dateReceived || '');
            const iso = cleanDate ? mmddyyyyToISO(cleanDate) : '';
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
            if (startISO && iso < startISO) continue;
            if (endISO && iso > endISO) continue;
            const rawStatus = String(t.status || '').trim().toLowerCase();
            const isClosed = rawStatus === 'closed' || rawStatus === 'resolved';
            const iqVal = String(t.inquiryComplaint || '').trim().toLowerCase();
            pushEnrichedEntry(t.category, t.platform, t.actionTaken || '', 1, isClosed ? 1 : 0, iqVal === 'inquiry' ? 1 : 0, iqVal === 'complaint' ? 1 : 0);
        }
    } else {
        for (let i = 0; i < allTickets.length; i++) {
            const t = allTickets[i];
            if (!t) continue;
            const cleanDate = formatCleanDate(t.dateReceived || t['DATE RECEIVED'] || '');
            if (!cleanDate) continue;
            const iso = mmddyyyyToISO(cleanDate);
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
            if (startISO && iso < startISO) continue;
            if (endISO && iso > endISO) continue;
            const rawStatus = String(t.status || '').trim().toLowerCase();
            const isClosed = rawStatus === 'closed' || rawStatus === 'resolved';
            const iqVal = String(t.inquiryComplaint || '').trim().toLowerCase();
            pushEnrichedEntry(t.category, t.platform, t.actionTaken || '', 1, isClosed ? 1 : 0, iqVal === 'inquiry' ? 1 : 0, iqVal === 'complaint' ? 1 : 0);
        }
    }

    const totalReceived = filtered.reduce((sum, item) => sum + item.count, 0);
    const resolvedCount = filtered.reduce((sum, item) => sum + item.closedCount, 0);
    const pendingCount = totalReceived - resolvedCount;
    const overallEfficiency = totalReceived > 0 ? ((resolvedCount / totalReceived) * 100).toFixed(1) : "0.0";

    const allSavedAndActivePortals = Array.from(activePortalsSet).sort((a, b) => {
        const idxA = savedPortalsList.indexOf(a);
        const idxB = savedPortalsList.indexOf(b);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return (platformDisplayMap[a] || a).localeCompare(platformDisplayMap[b] || b);
    });

    // 1. Concern Category counts (all categories counted for group/summary tables; exclude "Feedback" only from Top 10)
    const concernCounts = Object.create(null);
    const concernInquiryCounts = Object.create(null);
    const concernComplaintCounts = Object.create(null);
    for (let i = 0; i < filtered.length; i++) {
        const cName = filtered[i].normCat;
        if (!cName || isStrictTicketOrIdValue(cName)) continue;
        concernCounts[cName] = (concernCounts[cName] || 0) + filtered[i].count;
        concernInquiryCounts[cName] = (concernInquiryCounts[cName] || 0) + (filtered[i].inquiryCount || 0);
        concernComplaintCounts[cName] = (concernComplaintCounts[cName] || 0) + (filtered[i].complaintCount || 0);
    }

    const sortedAllConcerns = Object.entries(concernCounts)
        .filter(([concern]) => String(concern || "").trim().toLowerCase() !== "feedback")
        .map(([concern, count]) => ({ concern, count }))
        .sort((a, b) => b.count - a.count || a.concern.localeCompare(b.concern));
    const top10Concerns = sortedAllConcerns.slice(0, 10);

    const top10RowsHtml = top10Concerns.length > 0
        ? top10Concerns.map((item, idx) => {
            const pct = totalReceived > 0 ? ((item.count / totalReceived) * 100).toFixed(1) : "0.0";
            return `
                <tr>
                    <td class="font-mono font-bold text-center">${idx + 1}</td>
                    <td class="font-semibold">${escapeHtml(item.concern)}</td>
                    <td class="font-mono font-bold text-right">${item.count} (${pct}%)</td>
                </tr>
            `;
        }).join('')
        : `<tr><td colspan="3" class="text-center text-slate-500 italic">No concern/issue records for the selected period.</td></tr>`;

    const maxTop10 = Math.max(1, ...top10Concerns.map(x => x.count));
    const top10BarHtml = top10Concerns.length > 0
        ? top10Concerns.map((item, idx) => {
            const wPct = ((item.count / maxTop10) * 100).toFixed(1);
            const sharePct = totalReceived > 0 ? ((item.count / totalReceived) * 100).toFixed(1) : "0.0";
            return `
                <div class="report-bar-row">
                    <div class="report-bar-label" title="${escapeHtml(item.concern)}">#${idx + 1} ${escapeHtml(item.concern)}</div>
                    <div class="report-bar-track"><div class="report-bar-fill" style="width:${wPct}%;background:#0d9488;"></div></div>
                    <div class="report-bar-value">${item.count} (${sharePct}%)</div>
                </div>
            `;
        }).join('')
        : `<p class="text-xs text-slate-500 italic">No Top 10 bar data in this period.</p>`;

    // 2. Concern Categories by Group tally
    const groupsToShow = filterGroup ? [filterGroup] : CATEGORY_GROUPS;
    const groupCategoryRows = [];
    const accountedCategoriesLower = new Set();

    groupsToShow.forEach(grp => {
        const catsInGrp = AppState.settings.categoryGroups[grp] || [];
        catsInGrp.forEach(rawC => {
            const cleanRaw = String(rawC || '').trim();
            if (!cleanRaw || isTicketNumberOrId(cleanRaw)) return;
            const normC = normalizeCategoryLabel(cleanRaw);
            if (!normC || isTicketNumberOrId(normC)) return;
            const lower = normC.toLowerCase();
            if (accountedCategoriesLower.has(lower)) return;
            accountedCategoriesLower.add(lower);
            const cnt = concernCounts[normC] || 0;
            groupCategoryRows.push({ group: grp, category: normC, count: cnt, inquiry: concernInquiryCounts[normC] || 0, complaint: concernComplaintCounts[normC] || 0 });
        });
    });

    if (!filterGroup || filterGroup === "Other concerns") {
        Object.entries(concernCounts).forEach(([catLabel, cnt]) => {
            if (!catLabel || isTicketNumberOrId(catLabel)) return;
            const lower = catLabel.toLowerCase();
            if (!accountedCategoriesLower.has(lower)) {
                accountedCategoriesLower.add(lower);
                groupCategoryRows.push({ group: "Other concerns", category: catLabel, count: cnt, inquiry: concernInquiryCounts[catLabel] || 0, complaint: concernComplaintCounts[catLabel] || 0 });
            }
        });
    }

    groupCategoryRows.sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
    const groupSectionTotal = groupCategoryRows.reduce((sum, r) => sum + r.count, 0);
    const groupSectionInquiryTotal = groupCategoryRows.reduce((sum, r) => sum + (r.inquiry || 0), 0);
    const groupSectionComplaintTotal = groupCategoryRows.reduce((sum, r) => sum + (r.complaint || 0), 0);
    const smartLimits = getSmartReportRowLimits(getSelectedReportPaperSize());
    const GROUP_ROWS_PER_PAGE = smartLimits.groupRows;
    const groupChunks = [];
    if (groupCategoryRows.length === 0) {
        groupChunks.push({
            rowsHtml: `<tr><td colspan="4" class="text-center text-slate-500 italic">No concern categories configured for the selected group.</td></tr>`
        });
    } else {
        for (let i = 0; i < groupCategoryRows.length; i += GROUP_ROWS_PER_PAGE) {
            const slice = groupCategoryRows.slice(i, i + GROUP_ROWS_PER_PAGE);
            const isLast = (i + GROUP_ROWS_PER_PAGE) >= groupCategoryRows.length;
            const rowsMarkup = slice.map((row) => `
                <tr>
                    <td class="font-semibold text-slate-900">${escapeHtml(row.category)}</td>
                    <td class="text-right font-mono text-sky-700 font-semibold">${row.inquiry || 0}</td>
                    <td class="text-right font-mono text-rose-700 font-semibold">${row.complaint || 0}</td>
                    <td class="text-right font-mono font-bold text-slate-900">${row.count}</td>
                </tr>
            `).join('') + (isLast ? `
                <tr class="report-total-row">
                    <td>GRAND TOTAL</td>
                    <td class="text-right font-mono">${groupSectionInquiryTotal}</td>
                    <td class="text-right font-mono">${groupSectionComplaintTotal}</td>
                    <td class="text-right font-mono">${groupSectionTotal}</td>
                </tr>
            ` : '');
            groupChunks.push({ rowsHtml: rowsMarkup });
        }
    }
    const groupCardsHtml = groupChunks.map((chunk, chunkIdx) => {
        const pageSuffix = groupChunks.length > 1 ? ` — Page ${chunkIdx + 1} of ${groupChunks.length}` : '';
        return `
            <div class="report-a4-page report-group-page report-page-break">
            <div class="report-chart-card report-group-table-card space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h4 class="report-chart-title" style="margin:0;border:none;padding:0;">Concern Categories by Group (${escapeHtml(filterGroup || 'All Groups')})${escapeHtml(pageSuffix)}</h4>
                    ${chunkIdx === 0 ? `
                    <div class="flex items-center gap-1.5 no-print">
                        <label for="repCardCategoryGroupSelect" class="text-[10px] font-bold uppercase text-slate-500">Group:</label>
                        <select id="repCardCategoryGroupSelect" onchange="document.getElementById('repFilterCategoryGroup').value=this.value; generateReport();" class="bg-slate-100 border border-slate-300 rounded px-2 py-1 text-[11px] font-bold text-slate-800">
                            <option value="" ${!filterGroup ? 'selected' : ''}>All Groups</option>
                            ${CATEGORY_GROUPS.map(g => `<option value="${escapeHtml(g)}" ${filterGroup === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}
                        </select>
                    </div>` : ''}
                </div>
                <div class="overflow-x-auto">
                    <table class="report-summary-table">
                        <thead>
                            <tr>
                                <th style="vertical-align:middle;">Concern Category</th>
                                <th class="w-24 text-right" style="vertical-align:middle;">Inquiry</th>
                                <th class="w-24 text-right" style="vertical-align:middle;">Complaint</th>
                                <th class="w-24 text-right" style="vertical-align:middle;">Total</th>
                            </tr>
                        </thead>
                        <tbody>${chunk.rowsHtml}</tbody>
                    </table>
                </div>
            </div>
            </div>
        `;
    }).join('');

    // 3. Master List of Concerns & Tally per Saved Portal (respects selected Category Group & Platform filter)
    const masterConcernCounts = Object.create(null);
    const matrixCounts = Object.create(null);
    const masterSourceLogs = (filterGroup || filterPlatUpper) ? filtered : periodAllLogs;

    for (let i = 0; i < masterSourceLogs.length; i++) {
        const item = masterSourceLogs[i];
        const cKey = item.normCat.toLowerCase();
        masterConcernCounts[item.normCat] = (masterConcernCounts[item.normCat] || 0) + item.count;
        const mKey = `${cKey}||${item.upperPlat}`;
        matrixCounts[mKey] = (matrixCounts[mKey] || 0) + item.count;
    }

    const allConcernsList = Array.from(allConcernNamesSet)
        .filter(c => {
            if (!c || isTicketNumberOrId(c)) return false;
            if (filterGroup && getGroupFast(c) !== filterGroup) return false;
            return true;
        })
        .sort((a, b) => {
            const cA = masterConcernCounts[a] || 0;
            const cB = masterConcernCounts[b] || 0;
            return cB - cA || a.localeCompare(b);
        });

    const masterPortals = allSavedAndActivePortals;
    const portalHeaderCellsHtml = masterPortals.length > 0
        ? masterPortals.map(p => `<th class="text-center">${escapeHtml(platformDisplayMap[p] || p)}</th>`).join('')
        : `<th class="text-center text-slate-400">NO PORTALS</th>`;

    const allConcernsPortalTotals = Object.create(null);
    masterPortals.forEach(p => { allConcernsPortalTotals[p] = 0; });
    let allConcernsGrandTotal = 0;

    const preparedConcernRows = allConcernsList.map((catName, idx) => {
        const cKey = catName.toLowerCase();
        let rowTotal = 0;
        const cellsHtml = masterPortals.length > 0
            ? masterPortals.map(pName => {
                const cnt = matrixCounts[`${cKey}||${pName}`] || 0;
                rowTotal += cnt;
                allConcernsPortalTotals[pName] += cnt;
                return `<td class="text-center font-mono ${cnt > 0 ? 'font-bold text-slate-900' : 'text-slate-400'}">${cnt}</td>`;
            }).join('')
            : `<td class="text-center font-mono text-slate-400">0</td>`;
        allConcernsGrandTotal += rowTotal;
        return `
            <tr>
                <td class="font-mono text-center text-slate-600">${idx + 1}</td>
                <td class="font-semibold text-slate-900">${escapeHtml(catName)}</td>
                ${cellsHtml}
                <td class="text-center font-mono font-extrabold text-blue-900">${rowTotal}</td>
            </tr>
        `;
    });

    const masterTotalRowHtml = `
        <tr class="report-total-row">
            <td colspan="2">GRAND TOTAL</td>
            ${masterPortals.length > 0
                ? masterPortals.map(p => `<td class="text-center font-mono">${allConcernsPortalTotals[p] || 0}</td>`).join('')
                : `<td class="text-center font-mono">0</td>`}
            <td class="text-center font-mono">${allConcernsGrandTotal}</td>
        </tr>
    `;

    const MASTER_ROWS_PER_LANDSCAPE_PAGE = smartLimits.masterRows;
    const masterChunks = [];
    if (preparedConcernRows.length === 0) {
        masterChunks.push({ rowsHtml: `<tr><td colspan="${Math.max(1, masterPortals.length) + 3}" class="text-center text-slate-500 italic">No concern categories available.</td></tr>`, isLast: true });
    } else {
        for (let i = 0; i < preparedConcernRows.length; i += MASTER_ROWS_PER_LANDSCAPE_PAGE) {
            const slice = preparedConcernRows.slice(i, i + MASTER_ROWS_PER_LANDSCAPE_PAGE);
            const isLast = (i + MASTER_ROWS_PER_LANDSCAPE_PAGE) >= preparedConcernRows.length;
            masterChunks.push({
                rowsHtml: slice.join('') + (isLast ? masterTotalRowHtml : ''),
                isLast
            });
        }
    }

    const preparedByOfficers = getSelectedPreparedBySignatories();
    const baseSigList = ensureReportSignatoriesConfigured();
    const sigList = [
        ...preparedByOfficers.map(off => ({
            blockLabel: "Prepared By",
            name: off.name,
            designation: off.designation
        })),
        ...baseSigList.filter(s => String(s.blockLabel || "").toLowerCase() !== "prepared by")
    ];
    const sigColCount = Math.max(1, Math.min(4, sigList.length));
    const signatoriesBlockHtml = sigList.map(sig => `
        <div class="text-center p-1 flex flex-col justify-between" style="background:transparent;border:none;">
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-10 text-left">${escapeHtml(sig.blockLabel || "Signatory")}:</p>
            <div>
                <p class="font-extrabold text-xs uppercase text-slate-900 border-t border-slate-800 pt-1.5">${escapeHtml(sig.name || "")}</p>
                <p class="text-[11px] text-slate-700 mt-0.5">${escapeHtml(sig.designation || "")}</p>
            </div>
        </div>
    `).join("");

    const masterLandscapePagesHtml = masterChunks.map((chunk, chunkIdx) => {
        const pageLabel = `SUMMARY OF ISSUES/CONCERNS AND OTHER VARIABLES RECEIVED`;
        const pageCountLabel = masterChunks.length > 1 ? `Page ${chunkIdx + 1} of ${masterChunks.length}` : `Page 1 of 1`;
        const lastPageSigHtml = chunk.isLast ? `
                <div class="report-signatories-block pt-4 mt-4 border-t border-slate-300 w-full">
                    <div class="w-full" style="display:grid;grid-template-columns:repeat(${sigColCount}, minmax(0, 1fr));gap:28px;align-items:stretch;">
                        ${signatoriesBlockHtml}
                    </div>
                </div>` : '';
        return `
            <div class="report-a4-page report-landscape-page report-page-break space-y-2">
                <div class="flex items-center justify-between border-b-2 border-slate-800 pb-1.5">
                    <div>
                        <h4 class="report-chart-title" style="margin:0;border:none;padding:0;">${escapeHtml(pageLabel)}</h4>
                        <p class="text-[10px] text-slate-600 mt-0.5">Period: <span class="font-mono font-bold">${isoToMMDDYYYY(startISO)} — ${isoToMMDDYYYY(endISO)}</span>${filterGroup ? ` • Group: <strong>${escapeHtml(filterGroup)}</strong>` : ""} • Concern Category &amp; Portal Tally</p>
                    </div>
                    <span class="text-[10px] font-mono font-bold uppercase text-slate-600">${escapeHtml(pageCountLabel)}</span>
                </div>
                <div class="overflow-x-auto">
                    <table class="report-summary-table">
                        <thead>
                            <tr>
                                <th class="w-8 text-center">#</th>
                                <th>${escapeHtml(rc.colCatName)}</th>
                                ${portalHeaderCellsHtml}
                                <th class="text-center">${escapeHtml(rc.colCatTotal)}</th>
                            </tr>
                        </thead>
                        <tbody>${chunk.rowsHtml}</tbody>
                    </table>
                </div>
                ${lastPageSigHtml}
            </div>
        `;
    }).join('');

    // 4. Portal Status Summary (O(N) per portal)
    const portalStatsMap = Object.create(null);
    const filteredPortalsOrder = [];
    const seenFilteredPortal = new Set();

    for (let i = 0; i < filtered.length; i++) {
        const item = filtered[i];
        const pKey = item.upperPlat || "UNSPECIFIED";
        if (!platformDisplayMap[pKey]) {
            platformDisplayMap[pKey] = pKey;
        }
        if (!portalStatsMap[pKey]) {
            portalStatsMap[pKey] = { ack: 0, res: 0, pend: 0 };
        }
        portalStatsMap[pKey].ack += item.count;
        portalStatsMap[pKey].res += item.closedCount;
        portalStatsMap[pKey].pend += (item.count - item.closedCount);

        if (!seenFilteredPortal.has(pKey)) {
            seenFilteredPortal.add(pKey);
            filteredPortalsOrder.push(pKey);
        }
    }

    let totalAck = 0;
    let totalRes = 0;
    let totalPend = 0;
    const portalStatusSummaryData = [];
    const isArtaReportFilter = filterPlatUpper === "ARTA";
    let reportPortalsForSummary;
    if (isArtaReportFilter) {
        const defaultArtaSubs = ["ARTA - CART", "ARTA - NOTICE", "ARTA - ACKNOWLEDGEMENT"];
        const activeArtaSubs = filteredPortalsOrder.filter(p => isArtaSubPlatform(p));
        reportPortalsForSummary = Array.from(new Set([...defaultArtaSubs, ...activeArtaSubs]));
    } else {
        reportPortalsForSummary = filterPlatUpper
            ? filteredPortalsOrder.filter(p => matchesReportPlatformFilter(p, filterPlatUpper))
            : filteredPortalsOrder;
    }

    const portalStatusRowsHtml = reportPortalsForSummary.length > 0
        ? reportPortalsForSummary.map(pName => {
            const pLabel = platformDisplayMap[pName] || pName;
            const st = portalStatsMap[pName] || { ack: 0, res: 0, pend: 0 };
            const rate = st.ack > 0 ? ((st.res / st.ack) * 100).toFixed(1) : "0.0";
            totalAck += st.ack;
            totalRes += st.res;
            totalPend += st.pend;
            portalStatusSummaryData.push({ portal: pLabel, ack: st.ack, res: st.res, pend: st.pend, rate });
            return `
                <tr>
                    <td class="font-bold text-slate-900">${escapeHtml(pLabel)}</td>
                    <td class="text-center font-mono font-bold">${st.ack}</td>
                    <td class="text-center font-mono font-bold text-emerald-800">${st.res}</td>
                    <td class="text-center font-mono font-bold text-rose-700">${st.pend}</td>
                    <td class="text-center font-mono font-extrabold text-blue-900">${rate}%</td>
                </tr>
            `;
        }).join('') + `
            <tr class="report-total-row">
                <td>TOTAL (ALL PORTALS)</td>
                <td class="text-center font-mono">${totalAck}</td>
                <td class="text-center font-mono">${totalRes}</td>
                <td class="text-center font-mono">${totalPend}</td>
                <td class="text-center font-mono">${totalAck > 0 ? ((totalRes / totalAck) * 100).toFixed(1) : "0.0"}%</td>
            </tr>
        `
        : `<tr><td colspan="5" class="text-center text-slate-500 italic">No platform records found in this period.</td></tr>`;

    // 5. Regional Breakdown Table (O(N))
    const regMap = Object.create(null);
    const coMap = Object.create(null);
    const endorseSource = (summaryBuckets && !bucketsHaveAction)
        ? allTickets.filter(t => {
            if (!t) return false;
            const cleanDate = formatCleanDate(t.dateReceived || t['DATE RECEIVED'] || '');
            const iso = cleanDate ? mmddyyyyToISO(cleanDate) : '';
            if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
            if (startISO && iso < startISO) return false;
            if (endISO && iso > endISO) return false;
            const nCat = normalizeCategoryLabel(t.category);
            if (filterGroup && getGroupFast(nCat) !== filterGroup) return false;
            if (filterCat && nCat !== filterCat) return false;
            const cPlat = String(t.platform || '').trim().toUpperCase() || 'UNSPECIFIED';
            const uPlat = getReportPortalKey((cPlat === 'UNSPECIFIED' || isValidPortalColumnName(cPlat)) ? cPlat : 'UNSPECIFIED', filterPlatUpper);
            if (filterPlatUpper && !matchesReportPlatformFilter(uPlat, filterPlatUpper)) return false;
            return true;
        }).map(t => {
            const rs = String(t.status || '').trim().toLowerCase();
            const ic = (rs === 'closed' || rs === 'resolved') ? 1 : 0;
            return { normCat: normalizeCategoryLabel(t.category), actionTaken: t.actionTaken || '', count: 1, closedCount: ic };
        })
        : filtered;

    for (let i = 0; i < endorseSource.length; i++) {
        const item = endorseSource[i];
        const regionLabel = resolveEndorsedRegionLabel({ actionTaken: item.actionTaken });
        if (!regionLabel) continue;
        if (!regMap[regionLabel]) {
            regMap[regionLabel] = { office: regionLabel, total: 0, resolved: 0, pending: 0 };
        }
        const cnt = Number(item.count || 0);
        const cls = Number(item.closedCount || 0);
        regMap[regionLabel].total += cnt;
        regMap[regionLabel].resolved += cls;
        regMap[regionLabel].pending += Math.max(0, cnt - cls);
    }

    const endorsedRows = Object.values(regMap).sort((a, b) => b.total - a.total || a.office.localeCompare(b.office));
    let regGrandTotal = 0;
    let regGrandRes = 0;
    let regGrandPend = 0;

    const regionalRowsHtml = endorsedRows.length > 0
        ? endorsedRows.map(r => {
            regGrandTotal += r.total;
            regGrandRes += r.resolved;
            regGrandPend += r.pending;
            const regRate = r.total > 0 ? ((r.resolved / r.total) * 100).toFixed(1) : "0.0";
            return `
                <tr>
                    <td class="font-bold text-slate-900">${escapeHtml(r.office)}</td>
                    <td class="text-center font-mono font-extrabold text-blue-900">${r.total}</td>
                    <td class="text-center font-mono font-bold text-rose-700">${r.pending}</td>
                    <td class="text-center font-mono font-bold text-emerald-800">${r.resolved}</td>
                    <td class="text-center font-mono font-extrabold text-blue-900">${regRate}%</td>
                </tr>
            `;
        }).join('') + `
            <tr class="report-total-row">
                <td>TOTAL</td>
                <td class="text-center font-mono">${regGrandTotal}</td>
                <td class="text-center font-mono">${regGrandPend}</td>
                <td class="text-center font-mono">${regGrandRes}</td>
                <td class="text-center font-mono">${regGrandTotal > 0 ? ((regGrandRes / regGrandTotal) * 100).toFixed(1) : "0.0"}%</td>
            </tr>
        `
        : `<tr><td colspan="5" class="text-center text-slate-500 italic">No regional office endorsements recorded in this period.</td></tr>`;

    // 5B. CO Offices Endorsed Breakdown Table (O(N))
    for (let i = 0; i < endorseSource.length; i++) {
        const item = endorseSource[i];
        const coLabel = resolveEndorsedCoOfficeLabel({ actionTaken: item.actionTaken });
        if (!coLabel) continue;
        if (!coMap[coLabel]) {
            coMap[coLabel] = { office: coLabel, total: 0, resolved: 0, pending: 0 };
        }
        const cnt = Number(item.count || 0);
        const cls = Number(item.closedCount || 0);
        coMap[coLabel].total += cnt;
        coMap[coLabel].resolved += cls;
        coMap[coLabel].pending += Math.max(0, cnt - cls);
    }

    const coEndorsedRows = Object.values(coMap).sort((a, b) => b.total - a.total || a.office.localeCompare(b.office));
    let coGrandTotal = 0;
    let coGrandRes = 0;
    let coGrandPend = 0;

    const coOfficesRowsHtml = coEndorsedRows.length > 0
        ? coEndorsedRows.map(r => {
            coGrandTotal += r.total;
            coGrandRes += r.resolved;
            coGrandPend += r.pending;
            const coRate = r.total > 0 ? ((r.resolved / r.total) * 100).toFixed(1) : "0.0";
            return `
                <tr>
                    <td class="font-bold text-slate-900">${escapeHtml(r.office)}</td>
                    <td class="text-center font-mono font-extrabold text-blue-900">${r.total}</td>
                    <td class="text-center font-mono font-bold text-rose-700">${r.pending}</td>
                    <td class="text-center font-mono font-bold text-emerald-800">${r.resolved}</td>
                    <td class="text-center font-mono font-extrabold text-blue-900">${coRate}%</td>
                </tr>
            `;
        }).join('') + `
            <tr class="report-total-row">
                <td>TOTAL</td>
                <td class="text-center font-mono">${coGrandTotal}</td>
                <td class="text-center font-mono">${coGrandPend}</td>
                <td class="text-center font-mono">${coGrandRes}</td>
                <td class="text-center font-mono">${coGrandTotal > 0 ? ((coGrandRes / coGrandTotal) * 100).toFixed(1) : "0.0"}%</td>
            </tr>
        `
        : `<tr><td colspan="5" class="text-center text-slate-500 italic">No CO office endorsements recorded in this period.</td></tr>`;



    // 5C. Issues / Concerns by Region & Central Office (Region I -> NIR + Central Office)
    const REPORT_REGIONS_ORDER = [
        "REGION I", "REGION II", "REGION III", "REGION IV-A", "REGION IV-B",
        "REGION V", "REGION VI", "REGION VII", "REGION VIII", "REGION IX",
        "REGION X", "REGION XI", "REGION XII", "NCR", "CAR",
        "CARAGA", "BARMM", "NIR", "CENTRAL OFFICE"
    ];

    const resolveCanonicalRegionMatrixKey = (actionTakenVal) => {
        const rawAction = String(actionTakenVal || '').trim();
        if (!rawAction) return '';
        const regLbl = resolveEndorsedRegionLabel({ actionTaken: rawAction });
        const checkStr = (regLbl + ' ' + rawAction).toUpperCase();

        if (/\bREGION\s*(?:IV-?B|4-?B)\b|\bMIMAROPA\b/.test(checkStr)) return "REGION IV-B";
        if (/\bREGION\s*(?:IV-?A|4-?A)\b|\bCALABARZON\b/.test(checkStr)) return "REGION IV-A";
        if (/\bCARAGA\b|\bREGION\s*(?:XIII|13)\b/.test(checkStr)) return "CARAGA";
        if (/\bREGION\s*(?:XII|12)\b|\bSOCCSKSARGEN\b/.test(checkStr)) return "REGION XII";
        if (/\bREGION\s*(?:XI|11)\b|\bDAVAO\b/.test(checkStr)) return "REGION XI";
        if (/\bREGION\s*(?:IX|9)\b|\bZAMBOANGA\b/.test(checkStr)) return "REGION IX";
        if (/\bREGION\s*(?:VIII|8)\b|\bEASTERN\s+VISAYAS\b/.test(checkStr)) return "REGION VIII";
        if (/\bREGION\s*(?:VII|7)\b|\bCENTRAL\s+VISAYAS\b/.test(checkStr)) return "REGION VII";
        if (/\bREGION\s*(?:VI|6)\b|\bWESTERN\s+VISAYAS\b/.test(checkStr)) return "REGION VI";
        if (/\bREGION\s*(?:III|3)\b|\bCENTRAL\s+LUZON\b/.test(checkStr)) return "REGION III";
        if (/\bREGION\s*(?:II|2)\b|\bCAGAYAN\b/.test(checkStr)) return "REGION II";
        if (/\bNIR\b|\bNEGROS\s+ISLAND\b/.test(checkStr)) return "NIR";
        if (/\bNCR\b|\bNATIONAL\s+CAPITAL\b/.test(checkStr)) return "NCR";
        if (/\bBARMM\b|\bBARRM\b|\bBANGSAMORO\b/.test(checkStr)) return "BARMM";
        if (/\bCAR\b|\bCORDILLERA\b/.test(checkStr)) return "CAR";
        if (/\bREGION\s*(?:X|10)\b|\bNORTHERN\s+MINDANAO\b/.test(checkStr)) return "REGION X";
        if (/\bREGION\s*(?:V|5)\b|\bBICOL\b/.test(checkStr)) return "REGION V";
        if (/\bREGION\s*(?:I|1)\b|\bILOCOS\b/.test(checkStr)) return "REGION I";

        const coLbl = resolveEndorsedCoOfficeLabel({ actionTaken: rawAction });
        if (coLbl || /\bCENTRAL\s+OFFICE\b/.test(checkStr) || /\bENDORSE/i.test(rawAction)) return "CENTRAL OFFICE";
        return '';
    };

    const regionMatrixData = Object.create(null);
    REPORT_REGIONS_ORDER.forEach(rk => {
        regionMatrixData[rk] = { cats: Object.create(null), total: 0, resolved: 0, pending: 0 };
    });

    for (let i = 0; i < endorseSource.length; i++) {
        const item = endorseSource[i];
        const rk = resolveCanonicalRegionMatrixKey(item.actionTaken);
        if (!rk || !regionMatrixData[rk]) continue;
        const cName = String(item.normCat || 'Unspecified').trim() || 'Unspecified';
        if (isStrictTicketOrIdValue(cName)) continue;
        const cnt = Number(item.count || 0);
        const cls = Number(item.closedCount || 0);
        const pend = Math.max(0, cnt - cls);
        const bucket = regionMatrixData[rk];
        if (!bucket.cats[cName]) bucket.cats[cName] = { category: cName, total: 0, resolved: 0, pending: 0 };
        bucket.cats[cName].total += cnt;
        bucket.cats[cName].resolved += cls;
        bucket.cats[cName].pending += pend;
        bucket.total += cnt;
        bucket.resolved += cls;
        bucket.pending += pend;
    }

    const regionMatrixLists = Object.create(null);
    let rmGrandRec = 0, rmGrandRes = 0, rmGrandPend = 0;
    REPORT_REGIONS_ORDER.forEach(rk => {
        const b = regionMatrixData[rk];
        rmGrandRec += b.total;
        rmGrandRes += b.resolved;
        rmGrandPend += b.pending;
        regionMatrixLists[rk] = Object.values(b.cats).sort((a, b) => b.total - a.total || a.category.localeCompare(b.category));
    });

    // Filter out blank regions (0 endorsements) & separate Central Office into its own table
    const activeRegionalKeys = REPORT_REGIONS_ORDER.filter(rk => rk !== "CENTRAL OFFICE" && regionMatrixData[rk].total > 0);
    const coData = regionMatrixData["CENTRAL OFFICE"];
    const coList = regionMatrixLists["CENTRAL OFFICE"] || [];

    const buildRegionTableCardHtml = (tableRegions) => {
        if (!tableRegions || tableRegions.length === 0) return '';
        const maxRows = Math.max(1, ...tableRegions.map(rk => (regionMatrixLists[rk] || []).length));
        const pageWidthPct = (100 / tableRegions.length).toFixed(4);

        const groupHeaderCells = tableRegions.map(rk => `
            <th colspan="4" class="text-center font-extrabold tracking-wide" style="vertical-align:middle;background:#0f172a;color:#ffffff;border:1px solid #334155;font-size:9px;padding:5px 4px;width:${pageWidthPct}%;">
                ${escapeHtml(rk)}
            </th>
        `).join('');

        const subHeaderCells = tableRegions.map(() => `
            <th style="vertical-align:middle;background:#1e293b;color:#f8fafc;border:1px solid #334155;font-size:7px;padding:3px 3px;text-align:left;">CATEGORY</th>
            <th style="vertical-align:middle;background:#1e293b;color:#7dd3fc;border:1px solid #334155;font-size:6.5px;padding:3px 2px;text-align:center;" title="Received">RECEIVED</th>
            <th style="vertical-align:middle;background:#1e293b;color:#6ee7b7;border:1px solid #334155;font-size:6.5px;padding:3px 2px;text-align:center;" title="Resolved">RESOLVED</th>
            <th style="vertical-align:middle;background:#1e293b;color:#fda4af;border:1px solid #334155;font-size:6.5px;padding:3px 2px;text-align:center;" title="Pending">PENDING</th>
        `).join('');

        const bodyRows = [];
        for (let rIdx = 0; rIdx < maxRows; rIdx++) {
            const rowBg = rIdx % 2 === 0 ? '#ffffff' : '#f8fafc';
            const cells = tableRegions.map(rk => {
                const entry = (regionMatrixLists[rk] || [])[rIdx];
                if (!entry) {
                    return `
                        <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 4px;font-size:7.5px;background:${rowBg};"></td>
                        <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;background:${rowBg};"></td>
                        <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;background:${rowBg};"></td>
                        <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;background:${rowBg};"></td>
                    `;
                }
                return `
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 4px;font-size:7.5px;line-height:1.2;color:#0f172a;font-weight:600;background:${rowBg};word-break:break-word;" title="${escapeHtml(entry.category)}">${escapeHtml(entry.category)}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:700;color:#1e3a8a;background:${rowBg};">${entry.total}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:700;color:#065f46;background:${rowBg};">${entry.resolved}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:700;color:#9f1239;background:${rowBg};">${entry.pending}</td>
                `;
            }).join('');
            bodyRows.push(`<tr>${cells}</tr>`);
        }

        const totalCells = tableRegions.map(rk => {
            const b = regionMatrixData[rk];
            return `
                <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 4px;font-size:7.5px;font-weight:800;color:#0f172a;background:#e2e8f0;">TOTAL</td>
                <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:800;color:#1e3a8a;background:#dbeafe;">${b.total}</td>
                <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:800;color:#065f46;background:#d1fae5;">${b.resolved}</td>
                <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 2px;font-size:7.5px;text-align:center;font-family:monospace;font-weight:800;color:#9f1239;background:#ffe4e6;">${b.pending}</td>
            `;
        }).join('');

        const colgroupHtml = tableRegions.map(() => {
            const g = 100 / tableRegions.length;
            return `<col style="width:${(g * 0.52).toFixed(2)}%;" /><col style="width:${(g * 0.16).toFixed(2)}%;" /><col style="width:${(g * 0.16).toFixed(2)}%;" /><col style="width:${(g * 0.16).toFixed(2)}%;" />`;
        }).join('');

        const rangeLabel = tableRegions.length > 1
            ? `${escapeHtml(tableRegions[0])} — ${escapeHtml(tableRegions[tableRegions.length - 1])}`
            : escapeHtml(tableRegions[0]);

        return `
            <div class="space-y-1">
                <div style="font-size:8px;font-weight:800;color:#334155;text-transform:uppercase;letter-spacing:0.04em;">${rangeLabel}</div>
                <table class="region-matrix-table" style="width:100%;border-collapse:collapse;table-layout:fixed;">
                    <colgroup>${colgroupHtml}</colgroup>
                    <thead>
                        <tr>${groupHeaderCells}</tr>
                        <tr>${subHeaderCells}</tr>
                    </thead>
                    <tbody>
                        ${bodyRows.join('')}
                        <tr>${totalCells}</tr>
                    </tbody>
                </table>
            </div>
        `;
    };

    const buildCentralOfficeTableCardHtml = () => {
        if (!coData || coData.total <= 0) return '';
        const coRows = coList.map((entry, rIdx) => {
            const rowBg = rIdx % 2 === 0 ? '#ffffff' : '#f8fafc';
            return `
                <tr>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 6px;font-size:8px;color:#0f172a;font-weight:600;background:${rowBg};">${escapeHtml(entry.category)}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:700;color:#1e3a8a;background:${rowBg};">${entry.total}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:700;color:#065f46;background:${rowBg};">${entry.resolved}</td>
                    <td style="vertical-align:middle;border:1px solid #cbd5e1;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:700;color:#9f1239;background:${rowBg};">${entry.pending}</td>
                </tr>
            `;
        }).join('');
        return `
            <div class="space-y-1">
                <div style="font-size:8px;font-weight:800;color:#334155;text-transform:uppercase;letter-spacing:0.04em;">CENTRAL OFFICE (Non-Region Endorsements)</div>
                <table class="region-matrix-table" style="width:100%;border-collapse:collapse;table-layout:fixed;">
                    <colgroup><col style="width:64%;" /><col style="width:12%;" /><col style="width:12%;" /><col style="width:12%;" /></colgroup>
                    <thead>
                        <tr><th colspan="4" class="text-center font-extrabold tracking-wide" style="vertical-align:middle;background:#0f172a;color:#ffffff;border:1px solid #334155;font-size:9px;padding:5px 4px;">CENTRAL OFFICE</th></tr>
                        <tr>
                            <th style="vertical-align:middle;background:#1e293b;color:#f8fafc;border:1px solid #334155;font-size:7px;padding:3px 6px;text-align:left;">CATEGORY</th>
                            <th style="vertical-align:middle;background:#1e293b;color:#7dd3fc;border:1px solid #334155;font-size:7px;padding:3px 4px;text-align:center;">RECEIVED</th>
                            <th style="vertical-align:middle;background:#1e293b;color:#6ee7b7;border:1px solid #334155;font-size:7px;padding:3px 4px;text-align:center;">RESOLVED</th>
                            <th style="vertical-align:middle;background:#1e293b;color:#fda4af;border:1px solid #334155;font-size:7px;padding:3px 4px;text-align:center;">PENDING</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${coRows}
                        <tr>
                            <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 6px;font-size:8px;font-weight:800;color:#0f172a;background:#e2e8f0;">TOTAL</td>
                            <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:800;color:#1e3a8a;background:#dbeafe;">${coData.total}</td>
                            <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:800;color:#065f46;background:#d1fae5;">${coData.resolved}</td>
                            <td style="vertical-align:middle;border:1px solid #94a3b8;padding:3px 4px;font-size:8px;text-align:center;font-family:monospace;font-weight:800;color:#9f1239;background:#ffe4e6;">${coData.pending}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    };

    // Build individual tables (4 active regions per table) + separate Central Office table
    const REGIONS_PER_TABLE = 4;
    const allMatrixTableCards = [];
    for (let i = 0; i < activeRegionalKeys.length; i += REGIONS_PER_TABLE) {
        allMatrixTableCards.push(buildRegionTableCardHtml(activeRegionalKeys.slice(i, i + REGIONS_PER_TABLE)));
    }
    const coCardHtml = buildCentralOfficeTableCardHtml();
    if (coCardHtml) allMatrixTableCards.push(coCardHtml);

    // Pair 2 tables per landscape page to save paper
    const TABLES_PER_PAGE = 2;
    const matrixPageGroups = [];
    for (let i = 0; i < allMatrixTableCards.length; i += TABLES_PER_PAGE) {
        matrixPageGroups.push(allMatrixTableCards.slice(i, i + TABLES_PER_PAGE));
    }

    const regionCategoryMatrixPagesHtml = matrixPageGroups.length > 0
        ? matrixPageGroups.map((cardsPair, pageIdx) => {
            const isLastPage = pageIdx === matrixPageGroups.length - 1;
            const grandBarHtml = isLastPage ? `
                <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:8px;padding:6px 10px;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;font-size:9px;font-weight:800;color:#0f172a;">
                    <span style="text-transform:uppercase;color:#475569;">All Active Regions + CO Grand Total:</span>
                    <span style="color:#1e3a8a;font-family:monospace;">RECEIVED: ${rmGrandRec}</span>
                    <span style="color:#065f46;font-family:monospace;">RESOLVED: ${rmGrandRes}</span>
                    <span style="color:#9f1239;font-family:monospace;">PENDING: ${rmGrandPend}</span>
                </div>
            ` : '';
            return `
                <div class="report-landscape-page report-page-break">
                    <div class="report-chart-card space-y-3" style="padding:12px 14px;">
                        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 pb-2">
                            <div>
                                <h4 class="report-chart-title" style="margin:0;border:none;padding:0;">CONCERNS BY REGION &amp; CENTRAL OFFICE — CATEGORY BREAKDOWN</h4>
                                <p class="text-[9.5px] text-slate-600 mt-0.5">Period: <span class="font-mono font-bold">${isoToMMDDYYYY(startISO)} — ${isoToMMDDYYYY(endISO)}</span> • Active regions with endorsements only (blank regions hidden)</p>
                            </div>
                            <span class="region-matrix-page-pill text-[9px] font-bold uppercase px-2 py-1 rounded bg-slate-100 border border-slate-300 text-slate-700" style="display:inline-flex;align-items:center;justify-content:center;line-height:1;">Page ${pageIdx + 1} of ${matrixPageGroups.length}</span>
                        </div>
                        <div class="space-y-4">
                            ${cardsPair.join('')}
                        </div>
                        ${grandBarHtml}
                    </div>
                </div>
            `;
        }).join('')
        : `
            <div class="report-landscape-page report-page-break">
                <div class="report-chart-card space-y-2" style="padding:12px 14px;">
                    <h4 class="report-chart-title" style="margin:0;border:none;padding:0;">CONCERNS BY REGION &amp; CENTRAL OFFICE — CATEGORY BREAKDOWN</h4>
                    <p class="text-xs text-slate-500 italic py-4 text-center">No regional or Central Office endorsements recorded in this period.</p>
                </div>
            </div>
        `;

    const cfg = AppState.settings.reportConfig || {};
    const headerHtml = buildReportPageHeaderHtml(cfg, startISO, endISO, overallEfficiency, resolvedCount, totalReceived, cfg.title || "EXECUTIVE RESOLUTION & PORTAL PERFORMANCE REPORT");
    const pieHtml = buildPortalCategoryPieChartHtml(top10Concerns, totalReceived);
    const portalChartsHtml = buildPortalDistributionChartsHtml(portalStatusSummaryData);

    const docEl = document.getElementById('printableReportDocument');
    if (!docEl) return;

    docEl.innerHTML = `
        <div class="report-a4-page report-first-page space-y-3">
            ${headerHtml}

            <div class="report-kpi-grid grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div class="border border-slate-300 rounded-lg p-3 bg-slate-50">
                    <p class="text-[10px] font-bold uppercase text-slate-500">Total Records</p>
                    <p class="text-xl font-extrabold text-slate-900 font-mono mt-0.5">${totalReceived}</p>
                </div>
                <div class="border border-emerald-300 rounded-lg p-3 bg-emerald-50/60">
                    <p class="text-[10px] font-bold uppercase text-emerald-700">Resolved / Closed</p>
                    <p class="text-xl font-extrabold text-emerald-800 font-mono mt-0.5">${resolvedCount}</p>
                </div>
                <div class="border border-rose-300 rounded-lg p-3 bg-rose-50/60">
                    <p class="text-[10px] font-bold uppercase text-rose-700">Pending</p>
                    <p class="text-xl font-extrabold text-rose-800 font-mono mt-0.5">${pendingCount}</p>
                </div>
                <div class="border border-blue-300 rounded-lg p-3 bg-blue-50/60">
                    <p class="text-[10px] font-bold uppercase text-blue-700">Resolution Rate</p>
                    <p class="text-xl font-extrabold text-blue-900 font-mono mt-0.5">${overallEfficiency}%</p>
                </div>
            </div>

            <!-- 1. TOP 10 CONCERN CATEGORIES (FIRST PAGE BELOW HEADER & KPIS) -->
            <div class="report-chart-card space-y-3">
                <h4 class="report-chart-title">${escapeHtml(rc.hdrTop10)}</h4>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    <div class="lg:col-span-6 overflow-x-auto">
                        <table class="report-summary-table">
                            <thead>
                                <tr>
                                    <th class="w-14 text-center">${escapeHtml(rc.colTopRank)}</th>
                                    <th>${escapeHtml(rc.colTopConcern)}</th>
                                    <th class="w-28 text-right">${escapeHtml(rc.colTopCount)}</th>
                                </tr>
                            </thead>
                            <tbody>${top10RowsHtml}</tbody>
                        </table>
                    </div>
                    <div class="lg:col-span-6 space-y-2">
                        ${pieHtml}
                    </div>
                </div>
            </div>

            <!-- 1B. TOP 10 CONCERNS BAR DISTRIBUTION (PAGE 1 BELOW TOP 10 CONCERNS) -->
            <div class="report-chart-card space-y-2">
                <h4 class="report-chart-title">TOP 10 CONCERNS BAR DISTRIBUTION</h4>
                ${top10BarHtml}
            </div>
        </div>

        <!-- 2. CONCERN CATEGORIES BY GROUP (PAGINATED PER PAGE) -->
        ${groupCardsHtml}

        <!-- 3. PORTAL STATUS SUMMARY -->
        <div class="report-chart-card report-portal-endorse-card report-page-break space-y-2">
            <h4 class="report-chart-title">${escapeHtml(rc.hdrPortalStatus)}</h4>
            <div class="overflow-x-auto">
                <table class="report-summary-table">
                    <thead>
                        <tr>
                            <th>${escapeHtml(rc.colPortalName)}</th>
                            <th class="text-center">${escapeHtml(rc.colAck)}</th>
                            <th class="text-center">${escapeHtml(rc.colRes)}</th>
                            <th class="text-center">${escapeHtml(rc.colPend)}</th>
                            <th class="text-center">${escapeHtml(rc.colRate)}</th>
                        </tr>
                    </thead>
                    <tbody>${portalStatusRowsHtml}</tbody>
                </table>
            </div>
        </div>

        <!-- 3B. PORTAL DISTRIBUTION (PIE & BAR CHARTS) -->
        <div class="report-chart-card report-portal-endorse-card space-y-2">
            <h4 class="report-chart-title">Portal Distribution (Pie &amp; Bar Charts)</h4>
            ${portalChartsHtml}
        </div>

        <!-- 4. REGIONAL BREAKDOWN TABLE (ENDORSED, PENDING, RESOLVED, RESOLUTION RATE) -->
        <div class="report-chart-card report-portal-endorse-card report-page-break space-y-2">
            <h4 class="report-chart-title">${escapeHtml(rc.hdrRegionalEndorsed)}</h4>
            <div class="overflow-x-auto">
                <table class="report-summary-table">
                    <thead>
                        <tr>
                            <th>${escapeHtml(rc.colRegOffice)}</th>
                            <th class="text-center">ENDORSED</th>
                            <th class="text-center">PENDING</th>
                            <th class="text-center">RESOLVED</th>
                            <th class="text-center">RESOLUTION RATE (%)</th>
                        </tr>
                    </thead>
                    <tbody>${regionalRowsHtml}</tbody>
                </table>
            </div>
        </div>

        <!-- 4B. CO OFFICES BREAKDOWN TABLE (ENDORSED, PENDING, RESOLVED, RESOLUTION RATE) -->
        <div class="report-chart-card report-portal-endorse-card space-y-2">
            <h4 class="report-chart-title">${escapeHtml(rc.hdrCoEndorsed || "TOTAL CONCERNS ENDORSED TO CENTRAL OFFICE")}</h4>
            <div class="overflow-x-auto">
                <table class="report-summary-table">
                    <thead>
                        <tr>
                            <th class="text-center">${escapeHtml(rc.colCoOffice || "OFFICE")}</th>
                            <th class="text-center">ENDORSED</th>
                            <th class="text-center">PENDING</th>
                            <th class="text-center">RESOLVED</th>
                            <th class="text-center">RESOLUTION RATE (%)</th>
                        </tr>
                    </thead>
                    <tbody>${coOfficesRowsHtml}</tbody>
                </table>
            </div>
        </div>

        <!-- 4C. CONCERNS BY REGION & CENTRAL OFFICE (CATEGORY BREAKDOWN, LANDSCAPE PAGINATED) -->
        ${regionCategoryMatrixPagesHtml}

        <!-- 5. MASTER LIST OF CONCERNS & TALLY PER PORTAL (LANDSCAPE PAGINATED) -->
        ${isArtaReportFilter ? `
        <div class="report-chart-card report-portal-endorse-card space-y-2">
            <div class="report-signatories-block pt-2 w-full">
                <div class="w-full" style="display:grid;grid-template-columns:repeat(${sigColCount}, minmax(0, 1fr));gap:28px;align-items:stretch;">
                    ${signatoriesBlockHtml}
                </div>
            </div>
        </div>` : masterLandscapePagesHtml}


    `;
    try { autoFitReportPagesForPrint(docEl); } catch (e) {}
}
async function regenerateReportFresh(btnEl) {
    const origHtml = btnEl ? btnEl.innerHTML : '';
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerHTML = '⏳ Regenerating...';
    }
    try {
        window.__ltoReportSummaryCache = { key: '', ts: 0, buckets: null };
        await generateReport();
        if (typeof showToast === 'function') showToast('Report regenerated with latest data!', 'success');
    } catch (err) {
        console.error('Regenerate report error:', err);
        if (typeof showToast === 'function') showToast('Could not regenerate report.', 'error');
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.innerHTML = origHtml || '🔄 Regenerate Report';
        }
    }
}

function exportReportCSV() {
    if (!canUserGenerateReports()) return;
    const rawStart = document.getElementById('repStartDate')?.value || '';
    const rawEnd = document.getElementById('repEndDate')?.value || '';
    const startISO = rawStart ? mmddyyyyToISO(rawStart) : '';
    const endISO = rawEnd ? mmddyyyyToISO(rawEnd) : '';
    if (!startISO || !endISO) return;

    const filterGroup = document.getElementById('repFilterCategoryGroup')?.value || '';
    const filterCat = document.getElementById('repFilterCategory')?.value || '';
    const filterPlat = document.getElementById('repFilterPlatform')?.value || '';

    const filtered = (AppState.tickets || []).filter(t => {
        const cleanDate = formatCleanDate(t.dateReceived || t['DATE RECEIVED'] || '');
        const iso = mmddyyyyToISO(cleanDate);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < startISO || iso > endISO) return false;
        if (filterGroup && getGroupForCategory(t.category) !== filterGroup) return false;
        if (filterCat && String(t.category || '').trim() !== filterCat) return false;
        if (filterPlat && !matchesReportPlatformFilter(String(t.platform || '').trim().toUpperCase(), filterPlat.toUpperCase())) return false;
        return true;
    });

    let csv = 'Admin No,Platform,Ticket No,Date Received,Category Group,Category,Type,Inquiry/Complaint,Complainant,Details,Response,Action Taken,Status,Remarks\n' +
        filtered.map(t => `"${t.adminNo || ''}","${t.platform || ''}","${t.referralNo || ''}","${t.dateReceived || ''}","${getGroupForCategory(t.category)}","${t.category || ''}","${t.ticketType || ''}","${t.inquiryComplaint || ''}","${t.complainantName || ''}","${(t.ticketDetails || '').replace(/"/g, '""')}","${(t.responseDetails || '').replace(/"/g, '""')}","${t.actionTaken || ''}","${t.status || ''}","${(t.remarks || '').replace(/"/g, '""')}"`).join('\n');
    let blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    let a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Report_${startISO}_to_${endISO}.csv`;
    a.click();
}

function loadCustomAccomplishmentsStorage() {
    let localList = [];
    try {
        const raw = localStorage.getItem(CUSTOM_ACCOMPLISHMENTS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) localList = parsed;
        }
    } catch (e) {}
    const cloudList = (AppState.settings && Array.isArray(AppState.settings.customAccomplishments))
        ? AppState.settings.customAccomplishments
        : [];
    if (cloudList.length > 0) {
        const byId = new Map();
        cloudList.forEach(item => { if (item && item.id) byId.set(item.id, item); });
        localList.forEach(item => { if (item && item.id && !byId.has(item.id)) byId.set(item.id, item); });
        customAccomplishments = Array.from(byId.values());
    } else {
        customAccomplishments = localList;
    }
}

function saveCustomAccomplishmentsStorage(syncToCloud = true) {
    try {
        localStorage.setItem(CUSTOM_ACCOMPLISHMENTS_KEY, JSON.stringify(customAccomplishments));
    } catch (e) {}
    if (AppState && AppState.settings) {
        AppState.settings.customAccomplishments = [...customAccomplishments];
        persistLocalSettingsCache();
        if (syncToCloud && typeof saveAllSettingsToCloud === 'function') {
            saveAllSettingsToCloud(true, { skipUiRefresh: true, preserveCustomAccomplishments: true, allowPendingEditsOnly: true });
        }
    }
}

function initAccomplishmentTab() {
    loadCustomAccomplishmentsStorage();
    const startEl = document.getElementById('accStartDate');
    const endEl = document.getElementById('accEndDate');
    const customDateEl = document.getElementById('customAccDateInput');
    const customDateDisplay = document.getElementById('customAccDateDisplay');
    if ((customDateEl && !customDateEl.value) || (customDateDisplay && !customDateDisplay.value)) {
        setSystemDateInputValue('customAccDateInput', (customDateEl && customDateEl.value) || getTodayISO());
    }

    const scopeSel = document.getElementById('accAdminScope');
    if (scopeSel && !isSuperAdmin() && !isAdminTL()) {
        scopeSel.value = 'my';
        scopeSel.disabled = true;
    } else if (scopeSel) {
        scopeSel.disabled = false;
    }

    if (startEl && endEl && (!startEl.value || !endEl.value)) {
        setAccomplishmentPreset('today');
    } else {
        renderCustomAccomplishmentsManageList();
        generateAccomplishmentReport();
    }
}

function setAccomplishmentPreset(preset) {
    const now = new Date();
    const curStartVal = document.getElementById('accStartDate')?.value || '';
    let refYear = now.getFullYear();
    let refMonth = now.getMonth();
    if (curStartVal && /^\d{4}-\d{2}-\d{2}$/.test(curStartVal)) {
        const p = curStartVal.split('-');
        refYear = parseInt(p[0], 10);
        refMonth = parseInt(p[1], 10) - 1;
    }

    let start = new Date(now);
    let end = new Date(now);

    if (preset === '1st_cutoff') {
        start = new Date(refYear, refMonth, 1);
        end = new Date(refYear, refMonth, 15);
    } else if (preset === '2nd_cutoff') {
        start = new Date(refYear, refMonth, 16);
        end = new Date(refYear, refMonth + 1, 0);
    } else if (preset === 'weekly') {
        const day = now.getDay();
        const diffToMonday = day === 0 ? -6 : 1 - day;
        start = new Date(now); start.setDate(now.getDate() + diffToMonday);
        end = new Date(start); end.setDate(start.getDate() + 6);
    } else if (preset === 'monthly') {
        start = new Date(refYear, refMonth, 1);
        end = new Date(refYear, refMonth + 1, 0);
    }

    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setSystemDateInputValue('accStartDate', fmt(start));
    setSystemDateInputValue('accEndDate', fmt(end));
    renderCustomAccomplishmentsManageList();
    generateAccomplishmentReport();
}

function saveCustomAccomplishment(e) {
    e.preventDefault();
    const textInput = document.getElementById('customAccTitleInput');
    const dateInput = document.getElementById('customAccDateInput');
    const editIdxInput = document.getElementById('editCustomAccIndex');

    const text = (textInput?.value || '').trim();
    if (!text) return;
    const dateIso = dateInput?.value || getTodayISO();
    const editIdxStr = editIdxInput?.value ?? '';

    if (editIdxStr !== '' && customAccomplishments[parseInt(editIdxStr, 10)]) {
        const idx = parseInt(editIdxStr, 10);
        customAccomplishments[idx] = {
            ...customAccomplishments[idx],
            text,
            dateIso
        };
        showToast("Accomplishment item updated.");
    } else {
        customAccomplishments.push({
            id: 'ACC_' + Date.now(),
            text,
            dateIso,
            ownerUsername: currentUser.username || '',
            ownerAdminNo: currentUser.adminNo || deriveOperatorAdminNo(currentUser)
        });
        showToast("Accomplishment added after portal ticket list.");
    }

    try { localStorage.removeItem(getAccomplishmentManualEditKey()); } catch (e) {}
    saveCustomAccomplishmentsStorage();
    cancelEditCustomAccomplishment();
    renderCustomAccomplishmentsManageList();
    generateAccomplishmentReport();
}

function editCustomAccomplishment(idx) {
    const item = customAccomplishments[idx];
    if (!item) return;
    document.getElementById('editCustomAccIndex').value = String(idx);
    document.getElementById('customAccTitleInput').value = item.text || '';
    setSystemDateInputValue('customAccDateInput', item.dateIso || getTodayISO());
    document.getElementById('accFormHeaderLabel').textContent = "✏️ Edit Accomplishment Item";
    document.getElementById('btnSaveCustomAcc').textContent = "Update Item";
    document.getElementById('btnCancelEditAccItem').classList.remove('hidden');
    document.getElementById('customAccTitleInput').focus();
}

function cancelEditCustomAccomplishment() {
    const editIdxEl = document.getElementById('editCustomAccIndex');
    const titleEl = document.getElementById('customAccTitleInput');
    const dateEl = document.getElementById('customAccDateInput');
    const headerEl = document.getElementById('accFormHeaderLabel');
    const btnEl = document.getElementById('btnSaveCustomAcc');
    const cancelBtn = document.getElementById('btnCancelEditAccItem');
    if (editIdxEl) editIdxEl.value = '';
    if (titleEl) titleEl.value = '';
    setSystemDateInputValue('customAccDateInput', getTodayISO());
    if (headerEl) headerEl.textContent = "➕ Add Accomplishment (Auto-inserted after Portal Ticket List)";
    if (btnEl) btnEl.textContent = "+ Add Accomplishment";
    if (cancelBtn) cancelBtn.classList.add('hidden');
}

function deleteCustomAccomplishment(idx) {
    showSystemConfirm("Remove Accomplishment", "Remove this accomplishment item from the report?", () => {
        customAccomplishments.splice(idx, 1);
        try { localStorage.removeItem(getAccomplishmentManualEditKey()); } catch (e) {}
        saveCustomAccomplishmentsStorage();
        cancelEditCustomAccomplishment();
        renderCustomAccomplishmentsManageList();
        generateAccomplishmentReport();
        showToast("Accomplishment removed.");
    });
}

function renderCustomAccomplishmentsManageList() {
    const listEl = document.getElementById('customAccomplishmentsManageList');
    if (!listEl) return;

    const scope = document.getElementById('accAdminScope')?.value || 'my';
    const visibleItems = customAccomplishments
        .map((item, idx) => ({ item, idx }))
        .filter(({ item }) => {
            if (scope === 'all') return true;
            return String(item.ownerUsername || '').toLowerCase() === String(currentUser.username || '').toLowerCase() ||
                   String(item.ownerAdminNo || '').toLowerCase() === String(currentUser.adminNo || '').toLowerCase();
        });

    if (visibleItems.length === 0) {
        listEl.innerHTML = `<p class="text-[11px] text-slate-500 italic">No custom accomplishments added yet.</p>`;
        return;
    }

    listEl.innerHTML = visibleItems.map(({ item, idx }) => `
        <div class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5">
            <div class="min-w-0">
                <span class="text-white font-semibold block truncate">${escapeHtml(item.text)}</span>
                <span class="text-[10px] font-mono text-slate-400">${escapeHtml(isoToMMDDYYYY(item.dateIso || ''))}</span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
                <button type="button" onclick="editCustomAccomplishment(${idx})" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded text-[10px] font-bold">✏️</button>
                <button type="button" onclick="deleteCustomAccomplishment(${idx})" class="px-2 py-0.5 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold">🗑️</button>
            </div>
        </div>
    `).join('');
}

function setAccomplishmentPreviewEditState(editing) {
    isAccomplishmentPreviewEditing = !!editing;
    const docEl = document.getElementById("printableAccomplishmentDocument");
    const btn = document.getElementById("btnToggleEditAccPreview");
    const badge = document.getElementById("accEditModeBadge");

    if (docEl) {
        docEl.contentEditable = isAccomplishmentPreviewEditing ? "true" : "false";
        if (isAccomplishmentPreviewEditing) {
            docEl.classList.add("ring-2", "ring-amber-400");
            docEl.focus();
        } else {
            docEl.classList.remove("ring-2", "ring-amber-400");
        }
    }

    if (btn) {
        if (isAccomplishmentPreviewEditing) {
            btn.textContent = "✅ Done Editing";
            btn.className = "px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow transition";
        } else {
            btn.textContent = "✏️ Edit Report";
            btn.className = "px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg shadow transition";
        }
    }

    if (badge) {
        badge.classList.toggle("hidden", !isAccomplishmentPreviewEditing);
    }
}

function getAccomplishmentManualEditKey() {
    const startISO = document.getElementById('accStartDate')?.value || getTodayISO();
    const endISO = document.getElementById('accEndDate')?.value || getTodayISO();
    const scope = document.getElementById('accAdminScope')?.value || 'my';
    const uname = String(currentUser?.username || 'user').trim().toLowerCase();
    return `LTO_ACC_MANUAL_HTML_${uname}_${startISO}_${endISO}_${scope}`;
}

function toggleEditAccomplishmentPreview() {
    if (!document.getElementById("printableAccomplishmentDocument")) {
        generateAccomplishmentReport();
    }
    const wasEditing = isAccomplishmentPreviewEditing;
    setAccomplishmentPreviewEditState(!wasEditing);
    if (wasEditing) {
        const container = document.getElementById("accomplishmentReportContainer");
        if (container) {
            try { localStorage.setItem(getAccomplishmentManualEditKey(), container.innerHTML); } catch (e) {}
        }
        showToast("Edits saved and applied.");
    } else {
        showToast("Accomplishment report editing enabled.");
    }
}

function formatAccomplishmentPeriodHeading(startISO, endISO) {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const s = new Date(startISO + "T12:00:00");
    const e = new Date(endISO + "T12:00:00");
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return `${startISO} to ${endISO}`;

    const sMonth = months[s.getMonth()];
    const eMonth = months[e.getMonth()];
    const sDay = String(s.getDate()).padStart(2, "0");
    const eDay = String(e.getDate()).padStart(2, "0");
    const sYear = s.getFullYear();
    const eYear = e.getFullYear();

    if (startISO === endISO) {
        return `For ${sMonth} ${sDay}, ${sYear}`;
    }
    if (sYear === eYear && s.getMonth() === e.getMonth()) {
        return `For the Period of ${sMonth} ${sDay} to ${eDay}, ${sYear}`;
    }
    if (sYear === eYear) {
        return `For the Period of ${sMonth} ${sDay} to ${eMonth} ${eDay}, ${sYear}`;
    }
    return `For the Period of ${sMonth} ${sDay}, ${sYear} to ${eMonth} ${eDay}, ${eYear}`;
}

function generateAccomplishmentReport(forceRegenerate = false) {
    setAccomplishmentPreviewEditState(false);
    if (!forceRegenerate && typeof getAccomplishmentManualEditKey === 'function') {
        try {
            const savedManualHtml = localStorage.getItem(getAccomplishmentManualEditKey());
            const container = document.getElementById('accomplishmentReportContainer');
            if (savedManualHtml && container) {
                container.innerHTML = savedManualHtml;
                return;
            }
        } catch (e) {}
    }
    const startISO = document.getElementById('accStartDate')?.value || getTodayISO();
    const endISO = document.getElementById('accEndDate')?.value || getTodayISO();
    const scope = document.getElementById('accAdminScope')?.value || 'my';

    const startDate = new Date(startISO + "T00:00:00");
    const endDate = new Date(endISO + "T23:59:59");

    const filteredTickets = (AppState.tickets || []).filter(t => {
        if (!t.dateReceived) return false;
        const iso = mmddyyyyToISO(t.dateReceived);
        const tDate = new Date(iso + "T12:00:00");
        if (tDate < startDate || tDate > endDate) return false;
        if (scope === 'my' && !isTicketOwnedByCurrentUser(t)) return false;
        return true;
    });

    const portalOrder = [];
    const portalBreakdown = {};

    filteredTickets.forEach(t => {
        const portalName = String(t.platform || 'OTHER PORTAL').trim().toUpperCase();
        if (!portalBreakdown[portalName]) {
            portalBreakdown[portalName] = { received: 0, resolved: 0, pending: 0 };
            portalOrder.push(portalName);
        }
        portalBreakdown[portalName].received++;
        const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
        if (isClosed) portalBreakdown[portalName].resolved++;
        else portalBreakdown[portalName].pending++;
    });

    const formatPortalDisplayTitle = (portalCode) => {
        if (portalCode === 'FACEBOOK') return 'LTO Facebook Messenger and Comment Section';
        return `${portalCode} Portal`;
    };

    const portalBulletsHtml = portalOrder.length === 0
        ? `<li>Responded to queries received from assigned portals: <strong>0 tickets, 0 resolved, 0 pending</strong>;</li>`
        : portalOrder.map(portal => {
            const st = portalBreakdown[portal];
            const label = formatPortalDisplayTitle(portal);
            return `<li>Responded to queries received from the <strong>${escapeHtml(label)}: ${st.received} tickets, ${st.resolved} resolved, ${st.pending} pending</strong>;</li>`;
        }).join('');

    const matchingCustomAccs = customAccomplishments.filter(item => {
        if (scope === 'my') {
            const sameOwner = String(item.ownerUsername || '').toLowerCase() === String(currentUser.username || '').toLowerCase() ||
                              String(item.ownerAdminNo || '').toLowerCase() === String(currentUser.adminNo || '').toLowerCase();
            if (!sameOwner) return false;
        }
        if (!item.dateIso) return true;
        const d = new Date(item.dateIso + "T12:00:00");
        return d >= startDate && d <= endDate;
    });

    const customBulletsHtml = matchingCustomAccs.map(item => {
        const cleanTxt = String(item.text || '').trim();
        const withSemicolon = /[;.]$/.test(cleanTxt) ? cleanTxt : `${cleanTxt};`;
        return `<li>${escapeHtml(withSemicolon)}</li>`;
    }).join('');

    const cfg = AppState.settings.reportConfig || {};
    const periodHeading = formatAccomplishmentPeriodHeading(startISO, endISO);

    const operatorDisplayName = scope === 'all'
        ? 'ALL CPAO / PAT-SMT OPERATORS'
        : String(currentUser.name || currentUser.username || 'ADMIN').toUpperCase();

    const matchedSignatory = REPORT_SIGNATORIES.find(
        s => s.name.toLowerCase() === operatorDisplayName.toLowerCase()
    );
    const operatorDesignation = scope === 'all'
        ? 'Central Public Assistance Office'
        : (matchedSignatory ? matchedSignatory.designation : 'Public Relation Officer I');

    const approvedByName = cfg.notedName || 'MARY MAY M. JACOB';
    const approvedByDesig = cfg.notedDesig || 'Head, LTO-COMMS/CPAO';

    const container = document.getElementById('accomplishmentReportContainer');
    if (!container) return;

    container.innerHTML = `
        <div id="printableAccomplishmentDocument" class="space-y-6">
            <section class="report-a4-page" style="justify-content: flex-start; padding: 22mm 20mm;">
                <div class="text-center mb-10">
                    <h2 class="font-bold text-base sm:text-lg text-black tracking-normal">Accomplishment Report</h2>
                    <p class="font-bold text-base sm:text-lg text-black mt-0.5">${escapeHtml(periodHeading)}</p>
                </div>

                <div class="pl-4 sm:pl-8 pr-2">
                    <ul class="list-disc pl-6 space-y-3 text-sm sm:text-[15px] text-black leading-relaxed">
                        ${portalBulletsHtml}
                        ${customBulletsHtml}
                    </ul>
                </div>

                <div class="mt-24 pt-6 grid grid-cols-2 gap-8 text-sm sm:text-[15px] text-black">
                    <div class="text-center">
                        <p class="text-left pl-6 sm:pl-12 mb-12">Submitted by:</p>
                        <p class="font-bold uppercase text-black">${escapeHtml(operatorDisplayName)}</p>
                        <p class="text-black mt-0.5">${escapeHtml(operatorDesignation)}</p>
                    </div>
                    <div class="text-center">
                        <p class="text-left pl-6 sm:pl-12 mb-12">Approved by:</p>
                        <p class="font-bold uppercase text-black">${escapeHtml(approvedByName)}</p>
                        <p class="text-black mt-0.5">${escapeHtml(approvedByDesig)}</p>
                    </div>
                </div>
            </section>
        </div>
    `;
}

function printAccomplishmentReport() {
    const docEl = document.getElementById('printableAccomplishmentDocument');
    if (!docEl || !docEl.innerHTML.trim()) generateAccomplishmentReport();
    if (isAccomplishmentPreviewEditing) setAccomplishmentPreviewEditState(false);
    const previewHtml = document.getElementById('accomplishmentReportContainer')?.innerHTML || '';
    const target = document.getElementById('endorseLetterPrintArea');
    if (target && previewHtml) {
        target.dataset.prevHtml = target.innerHTML;
        target.dataset.prevClass = target.className;
        target.className = 'w-full max-w-[1120px]';
        target.innerHTML = previewHtml;
    }
    document.body.classList.add('printing-accomplishment');
    setTimeout(() => {
        window.print();
        setTimeout(() => {
            document.body.classList.remove('printing-accomplishment');
            if (target && target.dataset.prevHtml !== undefined) {
                target.innerHTML = target.dataset.prevHtml;
                target.className = target.dataset.prevClass || '';
                delete target.dataset.prevHtml;
                delete target.dataset.prevClass;
            }
        }, 400);
    }, 150);
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text).replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m]));
}

function isUnknownActionErrorMessage(msg) {
    const m = String(msg || "").toLowerCase();
    return m.includes("unknown action") || m.includes("invalid action") || m.includes("unsupported action") || (m.includes("action") && m.includes("not found"));
}

async function fetchWithRetry(url, options, maxRetries = 2) {
    const reqTimeout = (options && options.timeoutMs) ? Number(options.timeoutMs) : 12000;
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const resp = await fetchWithTimeout(url, options, reqTimeout);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            return resp;
        } catch (err) {
            lastError = err;
            if (attempt < maxRetries) {
                await new Promise(resolve => setTimeout(resolve, 300 * Math.pow(2, attempt)));
            }
        }
    }
    throw lastError;
}

function buildTicketPayload(actionName, targetRowIdx, t) {
    const cleanRow = Number(targetRowIdx) || Number(t.rowIndex) || 0;
    const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
    const active24h = !isClosed && !!(t.is24Hours || (t.extraData && t.extraData.is24Hours));
    const extraObj = {
        ...(t.extraData || {}),
        is24Hours: active24h
    };
    const extraStr = JSON.stringify(extraObj);
    const formattedDate = "'" + formatCleanDate(t.dateReceived);
    const refNoClean = String(t.referralNo || '').trim();
    const adminNoClean = String(t.adminNo || '').trim();
    const platformClean = String(t.platform || '').trim();
    const categoryClean = String(t.category || '').trim();
    const ticketTypeClean = String(t.ticketType || '').trim();
    const inquiryComplaintClean = String(t.inquiryComplaint || '').trim();
    const complainantClean = String(t.complainantName || '').trim();
    const ticketDetailsClean = String(t.ticketDetails || '').trim();
    const responseDetailsClean = String(t.responseDetails || '').trim();
    const actionTakenClean = String(t.actionTaken || '').trim();
    const statusClean = String(t.status || '').trim();
    const remarksClean = String(t.remarks || '').trim();

    const autoMonthly = isAutoMonthlyTabsEnabled();
    const isAddAction = ["addLog", "addTicket", "createLog", "createTicket", "create", "add", "insert", "append"].includes(actionName);
    const isEditAction = !isAddAction;
    const targetSheet = isAddAction
        ? (autoMonthly ? getMonthlyTabNameFromDate(formattedDate) : getActiveLogsWorksheetName())
        : (String(t._sheetName || '').trim() || (autoMonthly ? getMonthlyTabNameFromDate(formattedDate) : '') || getActiveLogsWorksheetName());

    return {
        action: actionName,
        requesterRole: (typeof currentUser !== 'undefined' && currentUser && currentUser.role) ? currentUser.role : '',
        isEditing: isEditAction,
        origReferralNo: String(t._origReferralNo || (typeof editingTicketOriginalState !== 'undefined' && editingTicketOriginalState ? editingTicketOriginalState.referralNo : '') || '').trim(),
        sheet: targetSheet,
        autoMonthlyTabs: autoMonthly,
        rowIndex: cleanRow,
        row: cleanRow,
        id: cleanRow,
        adminNo: adminNoClean,
        platform: platformClean,
        referralNo: refNoClean,
        ticketNo: refNoClean,
        dateReceived: formattedDate,
        category: categoryClean,
        ticketType: ticketTypeClean,
        inquiryComplaint: inquiryComplaintClean,
        complainantName: complainantClean,
        complainant: complainantClean,
        ticketDetails: ticketDetailsClean,
        details: ticketDetailsClean,
        responseDetails: responseDetailsClean,
        response: responseDetailsClean,
        actionTaken: actionTakenClean,
        status: statusClean,
        remarks: remarksClean,
        is24Hours: active24h,
        extraData: extraStr,
        data: {
            adminNo: adminNoClean,
            platform: platformClean,
            referralNo: refNoClean,
            dateReceived: formattedDate,
            category: categoryClean,
            ticketType: ticketTypeClean,
            inquiryComplaint: inquiryComplaintClean,
            complainantName: complainantClean,
            ticketDetails: ticketDetailsClean,
            responseDetails: responseDetailsClean,
            actionTaken: actionTakenClean,
            status: statusClean,
            remarks: remarksClean,
            is24Hours: active24h,
            extraData: extraStr
        },
        "ADMIN NO.": adminNoClean,
        "PLATFORM": platformClean,
        "REFERRAL / TICKET NUMBER": refNoClean,
        "REFERRAL / TICKET NO.": refNoClean,
        "DATE RECEIVED": formattedDate,
        "CATEGORY": categoryClean,
        "TYPE OF TICKET": ticketTypeClean,
        "INQUIRY / COMPLAINT": inquiryComplaintClean,
        "NAME OF COMPLAINANT": complainantClean,
        "DETAILS OF TICKET": ticketDetailsClean,
        "DETAILS OF RESPONSE": responseDetailsClean,
        "ACTION TAKEN": actionTakenClean,
        "STATUS": statusClean,
        "REMARKS": remarksClean
    };
}

async function sendTicketPayloadToAppsScript(actionName, targetRowIdx, t, maxRetries = 2, timeoutMs = 12000) {
    const payload = buildTicketPayload(actionName, targetRowIdx, t);
    const resp = maxRetries <= 0
        ? await (async () => {
            const r = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload)
            }, timeoutMs);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r;
        })()
        : await fetchWithRetry(getActiveSettingsAppsScriptUrl(), {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
        }, maxRetries);
    const rawText = await resp.text();
    let resData = {};
    try { resData = rawText ? JSON.parse(rawText) : {}; } catch (e) { resData = {}; }
    const errMsg = (resData && (resData.error || (resData.success === false && (resData.message || "Save failed")))) || "";
    return { resData, errMsg };
}

function openAddModal() {
    if (isLogsPausedForCurrentUser()) {
        showSystemAlert("Logging Paused", "Adding new ticket logs is temporarily paused by the Super Admin. Please wait until logging is resumed.", "⏸️");
        return;
    }
    populateDropdowns();
    document.getElementById('editTicketIndex').value = '';
    editingTicketOriginalState = null;
    document.getElementById('ticketModalTitle').textContent = 'Add New Ticket Log';

    const rawDraft = lastTicketModalDraft;
    lastTicketModalDraft = null;
    const hasMeaningfulDraft = !!(rawDraft && (
        String(rawDraft.category || '').trim() ||
        String(rawDraft.complainantName || '').trim() ||
        String(rawDraft.ticketDetails || '').trim() ||
        String(rawDraft.responseDetails || '').trim() ||
        String(rawDraft.remarks || '').trim()
    ));
    const draft = hasMeaningfulDraft ? rawDraft : null;

    const assignedAdminNo = currentUser.adminNo || deriveOperatorAdminNo(currentUser) || "ADMIN 36";
    document.getElementById('formAdminNo').value = draft ? draft.adminNo : assignedAdminNo;
    document.getElementById('formAdminNo').readOnly = true;
    document.getElementById('formAdminNo').classList.add('opacity-75', 'cursor-not-allowed');

    if (draft) {
        document.getElementById('formPlatform').value = draft.platform;
        document.getElementById('formReferralNo').value = draft.referralNo;
        setSystemDateInputValue('formDateReceived', draft.dateReceived);
        document.getElementById('formCategorySearch').value = draft.category;
        document.getElementById('formTicketType').value = draft.ticketType;
        const iqDraftEl = document.getElementById('formInquiryComplaint');
        if (iqDraftEl) iqDraftEl.value = draft.inquiryComplaint || '';
        document.getElementById('formComplainantName').value = draft.complainantName;
        document.getElementById('formTicketDetails').value = draft.ticketDetails;
        document.getElementById('formResponseDetails').value = draft.responseDetails;
        document.getElementById('formActionTaken').value = draft.actionTaken;
        document.getElementById('formStatus').value = draft.status;
        document.getElementById('formRemarks').value = draft.remarks;
        document.getElementById('formIs24Hours').checked = !!draft.is24Hours;
    } else {
        checkScheduledPortalAssignment();
        const defaultPlatform = getEffectiveDefaultPortalForUser(currentUser, new Date());
        if (defaultPlatform) {
            const matchedOpt = Array.from(document.getElementById('formPlatform').options).find(
                o => String(o.value || '').trim().toLowerCase() === defaultPlatform.toLowerCase()
            );
            if (matchedOpt) {
                document.getElementById('formPlatform').value = matchedOpt.value;
            }
        }
        setSystemDateInputValue('formDateReceived', getTodayISO());
        document.getElementById('formCategorySearch').value = '';
        document.getElementById('formComplainantName').value = '';
        document.getElementById('formTicketDetails').value = '';
        document.getElementById('formResponseDetails').value = '';
        document.getElementById('formRemarks').value = '';
        document.getElementById('formIs24Hours').checked = false;
        const typeSel = document.getElementById('formTicketType');
        if (typeSel && typeSel.options.length > 0) {
            const simpleOpt = Array.from(typeSel.options).find(o => /^simple\b/i.test(String(o.value || '').trim()))
                || Array.from(typeSel.options).find(o => String(o.value || '').toLowerCase().includes('simple'));
            if (simpleOpt) {
                typeSel.value = simpleOpt.value;
            } else {
                typeSel.selectedIndex = 0;
            }
        }
        const actionSel = document.getElementById('formActionTaken');
        if (actionSel) {
            const answeredOpt = Array.from(actionSel.options).find(o => o.value.trim().toLowerCase() === 'answered');
            if (answeredOpt) {
                actionSel.value = answeredOpt.value;
            } else if (actionSel.options.length > 0) {
                actionSel.selectedIndex = 0;
            }
        }
        const statusSel = document.getElementById('formStatus');
        if (statusSel && Array.from(statusSel.options).some(o => o.value.toLowerCase() === 'closed')) {
            statusSel.value = Array.from(statusSel.options).find(o => o.value.toLowerCase() === 'closed').value;
        }
        const cfg = getSelectedPlatformAutoGenConfig();
        if (!cfg.autoGen) {
            document.getElementById('formReferralNo').value = '';
        }
        autoGenTicketNo(!!cfg.autoGen);
    }

    if (AppState.settings.customFields) {
        AppState.settings.customFields.forEach(cf => {
            const el = document.getElementById(`customField_${cf.id}`);
            if (el) el.value = (draft && draft.extraData && draft.extraData[cf.id]) || '';
        });
    }

    syncReferralInputLockState();
    document.getElementById('ticketModal').style.display = 'flex';
}

function openEditModal(idx) {
    const t = AppState.tickets[idx];
    if (!t) return;
    if (!canMutateTicket(t)) {
        showSystemAlert("Access Restricted", "You can only edit or delete ticket logs assigned to your own Admin account.", "🔒");
        return;
    }

    populateDropdowns();
    document.getElementById('editTicketIndex').value = idx;
    editingTicketOriginalState = {
        ...t,
        extraData: { ...(t.extraData || {}) }
    };
    document.getElementById('ticketModalTitle').textContent = `Edit Ticket Log (#${t.referralNo})`;

    document.getElementById('formAdminNo').value = t.adminNo;
    document.getElementById('formAdminNo').readOnly = true;
    document.getElementById('formAdminNo').classList.add('opacity-75', 'cursor-not-allowed');

    const platSel = document.getElementById('formPlatform');
    if (platSel && t.platform) {
        const platMatch = Array.from(platSel.options).find(o => o.value.trim().toLowerCase() === String(t.platform).trim().toLowerCase());
        if (platMatch) {
            platSel.value = platMatch.value;
        } else {
            const opt = document.createElement('option');
            opt.value = t.platform;
            opt.textContent = t.platform;
            platSel.appendChild(opt);
            platSel.value = t.platform;
        }
    } else if (platSel) {
        platSel.value = '';
    }

    document.getElementById('formReferralNo').value = t.referralNo;
    setSystemDateInputValue('formDateReceived', mmddyyyyToISO(t.dateReceived));
    document.getElementById('formCategorySearch').value = t.category || '';

    const typeSel = document.getElementById('formTicketType');
    if (typeSel && t.ticketType) {
        const typeMatch = Array.from(typeSel.options).find(o => o.value.trim().toLowerCase() === String(t.ticketType).trim().toLowerCase());
        if (typeMatch) {
            typeSel.value = typeMatch.value;
        } else {
            const opt = document.createElement('option');
            opt.value = t.ticketType;
            opt.textContent = t.ticketType;
            typeSel.appendChild(opt);
            typeSel.value = t.ticketType;
        }
    } else if (typeSel) {
        typeSel.value = '';
    }

    const iqSel = document.getElementById('formInquiryComplaint');
    if (iqSel) {
        const iqVal = String(t.inquiryComplaint || '').trim();
        const iqMatch = Array.from(iqSel.options).find(o => o.value.trim().toLowerCase() === iqVal.toLowerCase());
        iqSel.value = iqMatch ? iqMatch.value : '';
    }

    document.getElementById('formComplainantName').value = t.complainantName;
    document.getElementById('formTicketDetails').value = t.ticketDetails;
    document.getElementById('formResponseDetails').value = t.responseDetails;

    const actSel = document.getElementById('formActionTaken');
    if (actSel && t.actionTaken && !Array.from(actSel.options).some(o => o.value.toLowerCase() === t.actionTaken.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = t.actionTaken;
        opt.textContent = t.actionTaken;
        actSel.appendChild(opt);
    }
    if (actSel) actSel.value = t.actionTaken;

    const statSel = document.getElementById('formStatus');
    if (statSel && t.status && !Array.from(statSel.options).some(o => o.value.toLowerCase() === t.status.toLowerCase())) {
        const opt = document.createElement('option');
        opt.value = t.status;
        opt.textContent = t.status;
        statSel.appendChild(opt);
    }
    if (statSel) statSel.value = t.status;

    document.getElementById('formRemarks').value = t.remarks;

    const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
    const is24hEnabled = !isClosed && !!(t.is24Hours || (t.extraData && t.extraData.is24Hours));
    document.getElementById('formIs24Hours').checked = is24hEnabled;

    if (AppState.settings.customFields) {
        AppState.settings.customFields.forEach(cf => {
            const el = document.getElementById(`customField_${cf.id}`);
            if (el) el.value = (t.extraData && t.extraData[cf.id]) || '';
        });
    }

    syncReferralInputLockState();
    document.getElementById('ticketModal').style.display = 'flex';
}

function closeTicketModal() {
    const editIdxStr = document.getElementById('editTicketIndex')?.value;
    if (editIdxStr === '') {
        lastTicketModalDraft = {
            adminNo: document.getElementById('formAdminNo')?.value || '',
            platform: document.getElementById('formPlatform')?.value || '',
            referralNo: document.getElementById('formReferralNo')?.value || '',
            dateReceived: document.getElementById('formDateReceived')?.value || getTodayISO(),
            category: document.getElementById('formCategorySearch')?.value || '',
            ticketType: document.getElementById('formTicketType')?.value || '',
            inquiryComplaint: document.getElementById('formInquiryComplaint')?.value || '',
            complainantName: document.getElementById('formComplainantName')?.value || '',
            ticketDetails: document.getElementById('formTicketDetails')?.value || '',
            responseDetails: document.getElementById('formResponseDetails')?.value || '',
            actionTaken: document.getElementById('formActionTaken')?.value || '',
            status: document.getElementById('formStatus')?.value || 'Closed',
            remarks: document.getElementById('formRemarks')?.value || '',
            is24Hours: !!document.getElementById('formIs24Hours')?.checked,
            extraData: {}
        };
        if (AppState.settings.customFields) {
            AppState.settings.customFields.forEach(cf => {
                const el = document.getElementById(`customField_${cf.id}`);
                if (el) lastTicketModalDraft.extraData[cf.id] = el.value;
            });
        }
    }
    const catList = document.getElementById('categoryDropdownList');
    if (catList) catList.classList.add('hidden');
    closeGlobalSystemDatePicker();
    editingTicketOriginalState = null;
    document.getElementById('ticketModal').style.display = 'none';
}

function getSelectedPlatformAutoGenConfig() {
    const platformName = (document.getElementById('formPlatform')?.value || "").trim();
    const found = (AppState.settings.platforms || []).find(p => {
        const pName = typeof p === 'string' ? p : (p.name || p.platform || '');
        return String(pName).trim().toLowerCase() === platformName.toLowerCase();
    });
    if (found && typeof found !== 'string') {
        const rawFlag = found.autoGen !== undefined ? found.autoGen : (found.auto_gen !== undefined ? found.auto_gen : found.autogen);
        const isAuto = rawFlag === true || rawFlag === 1 || ["true", "yes", "1", "on"].includes(String(rawFlag || "").trim().toLowerCase());
        return {
            autoGen: isAuto,
            prefix: String(found.prefix || "CPAO").trim() || "CPAO"
        };
    }

    // Fallback: if this platform exists in AppState.tickets with an auto-generated pattern (<PREFIX>-<8DIGITS>-<ADMIN>-<SEQ>), infer autoGen & prefix
    if (platformName && Array.isArray(AppState.tickets)) {
        const lowerPlat = platformName.toLowerCase();
        for (let i = AppState.tickets.length - 1; i >= 0; i--) {
            const t = AppState.tickets[i];
            if (String(t?.platform || "").trim().toLowerCase() !== lowerPlat) continue;
            const ref = String(t?.referralNo || "").trim().toUpperCase();
            const m = ref.match(/^([A-Z0-9]+)-(\d{8})-([A-Z0-9]+)-(\d+)$/);
            if (m && m[1]) {
                return { autoGen: true, prefix: m[1] };
            }
        }
    }

    return { autoGen: false, prefix: "CPAO" };
}

function syncReferralInputLockState() {
    const refInput = document.getElementById('formReferralNo');
    if (!refInput) return;
    const isPrivileged = isSuperAdmin() || isAdminTL();
    const cfg = getSelectedPlatformAutoGenConfig();
    const shouldLock = !isPrivileged && !!cfg.autoGen;
    refInput.readOnly = shouldLock;
    refInput.setAttribute('aria-readonly', shouldLock ? 'true' : 'false');
    if (shouldLock) {
        refInput.classList.remove('bg-slate-950', 'border-slate-800', 'text-amber-300');
        refInput.classList.add('bg-slate-900', 'border-slate-700', 'text-slate-400', 'opacity-75', 'cursor-not-allowed');
    } else {
        refInput.classList.remove('bg-slate-900', 'border-slate-700', 'text-slate-400', 'opacity-75', 'cursor-not-allowed');
        refInput.classList.add('bg-slate-950', 'border-slate-800', 'text-amber-300');
    }
}

function getNextTicketSequenceFor(prefix, cleanDateNoSlash, adminNum, ticketsList = AppState.tickets) {
    let maxSeq = 0;
    const prefixClean = String(prefix || "CPAO").trim().toUpperCase();
    const dateDigits = String(cleanDateNoSlash || "").replace(/\D/g, "");
    const adminDigits = String(adminNum || "").replace(/\D/g, "") || String(adminNum || "").trim().toUpperCase();

    const queuedTickets = (typeof loadPendingSyncQueue === 'function')
        ? loadPendingSyncQueue().map(q => q && q.ticketObj).filter(Boolean)
        : [];
    const combinedList = [...(ticketsList || []), ...queuedTickets];

    combinedList.forEach(t => {
        const ref = String(t.referralNo || "").trim().toUpperCase();
        if (!ref) return;

        const parts = ref.split('-').map(p => p.trim());
        if (parts.length >= 4) {
            const refPrefix = parts[0];
            const refDateDigits = parts[1].replace(/\D/g, "");
            const refAdminDigits = parts[2].replace(/\D/g, "") || parts[2];
            const seqMatch = parts[parts.length - 1].match(/^(\d+)$/);

            if (
                refPrefix === prefixClean &&
                refDateDigits === dateDigits &&
                refAdminDigits === adminDigits &&
                seqMatch
            ) {
                const seqVal = parseInt(seqMatch[1], 10);
                if (!isNaN(seqVal) && seqVal > maxSeq) maxSeq = seqVal;
            }
        }
    });

    return String(maxSeq + 1).padStart(2, '0');
}

function isAutoGeneratedTicketNumber(ticketNo) {
    const clean = String(ticketNo || "").trim().toUpperCase();
    if (!clean) return false;
    const configuredPrefixes = (AppState.settings?.platforms || [])
        .filter(p => typeof p === "object" && !!p.autoGen)
        .map(p => String(p.prefix || "").trim().toUpperCase())
        .filter(Boolean);
    const knownAutoPrefixes = Array.from(new Set(["CPAO", "IMKC", ...configuredPrefixes]));
    const parts = clean.split("-").map(s => s.trim());
    if (parts.length < 4) return false;
    const prefixMatch = knownAutoPrefixes.includes(parts[0]);
    const dateMatch = /^\d{8}$/.test(parts[1].replace(/\D/g, ""));
    const seqMatch = /^\d+$/.test(parts[parts.length - 1]);
    return prefixMatch && dateMatch && seqMatch;
}

function autoGenTicketNo(force = false) {
    syncReferralInputLockState();
    const editIdx = document.getElementById('editTicketIndex')?.value;
    if (editIdx !== '' && !force) return;

    const cfg = getSelectedPlatformAutoGenConfig();
    const refInput = document.getElementById('formReferralNo');
    const helperEl = document.getElementById('referralModeHelperText');
    if (!refInput) return;

    const rawAdmin = (document.getElementById('formAdminNo')?.value || currentUser.adminNo || currentUser.username || "").trim();
    const adminDigitsMatch = rawAdmin.match(/\d+/);
    const adminNum = adminDigitsMatch ? adminDigitsMatch[0] : (rawAdmin.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || "36");

    const dateVal = document.getElementById('formDateReceived')?.value || getTodayISO();
    const mdy = isoToMMDDYYYY(dateVal);
    const cleanDateNoSlash = mdy.replace(/\//g, "");

    if (!cfg.autoGen && !force) {
        if (isAutoGeneratedTicketNumber(refInput.value)) {
            refInput.value = "";
        }
        refInput.readOnly = false;
        refInput.removeAttribute('aria-readonly');
        refInput.classList.remove('bg-slate-900', 'border-slate-700', 'text-slate-400', 'opacity-75', 'cursor-not-allowed');
        refInput.classList.add('bg-slate-950', 'border-slate-800', 'text-amber-300');
        if (helperEl) {
            helperEl.textContent = "";
            helperEl.className = "hidden";
        }
        return;
    }

    const nextSeq = getNextTicketSequenceFor(cfg.prefix, cleanDateNoSlash, adminNum, AppState.tickets);
    refInput.value = `${cfg.prefix}-${cleanDateNoSlash}-${adminNum}-${nextSeq}`;
    syncReferralInputLockState();
    if (helperEl) {
        helperEl.textContent = "";
        helperEl.className = "hidden";
    }
}

function buildTicketExactSignature(t) {
    if (!t || typeof t !== 'object') return '';
    const norm = (v, isDate = false) => {
        const raw = isDate ? formatCleanDate(v || '') : String(v || '');
        return raw.replace(/\s+/g, ' ').trim().toLowerCase();
    };
    return [
        norm(t.adminNo),
        norm(t.platform),
        norm(t.referralNo),
        norm(t.dateReceived, true),
        norm(t.category),
        norm(t.ticketType),
        norm(t.inquiryComplaint),
        norm(t.complainantName),
        norm(t.ticketDetails),
        norm(t.responseDetails),
        norm(t.actionTaken),
        norm(t.status),
        norm(t.remarks)
    ].join('|');
}

function saveTicketForm(e) {
    e.preventDefault();
    if (isSavingTicket) return;

    const editIdxStr = document.getElementById('editTicketIndex').value;
    const isEditing = editIdxStr !== '';
    if (!isEditing && isLogsPausedForCurrentUser()) {
        showSystemAlert("Logging Paused", "Adding new ticket logs is temporarily paused by the Super Admin. Please wait until logging is resumed.", "⏸️");
        return;
    }
    const idx = isEditing ? parseInt(editIdxStr, 10) : -1;

    if (isEditing && AppState.tickets[idx] && !canMutateTicket(AppState.tickets[idx])) {
        showSystemAlert("Access Restricted", "You can only modify ticket logs assigned to your own Admin account.", "🔒");
        return;
    }

    const reqChecks = [
        { id: 'formPlatform', label: 'Platform' },
        { id: 'formReferralNo', label: 'Referral / Ticket No.' },
        { id: 'formDateReceived', label: 'Date Received' },
        { id: 'formCategorySearch', label: 'Concern Category' },
        { id: 'formTicketType', label: 'Type of Ticket' },
        { id: 'formInquiryComplaint', label: 'Inquiry / Complaint' },
        { id: 'formComplainantName', label: 'Name of Complainant' },
        { id: 'formTicketDetails', label: 'Details of Ticket' },
        { id: 'formResponseDetails', label: 'Details of Response' },
        { id: 'formActionTaken', label: 'Action Taken' },
        { id: 'formStatus', label: 'Status' }
    ];
    const missingLabels = reqChecks
        .filter(c => !String(document.getElementById(c.id)?.value || '').trim())
        .map(c => c.label);
    if (missingLabels.length > 0) {
        showSystemAlert("Required Fields Missing", "Please fill out all required fields (except Remarks):\n• " + missingLabels.join("\n• "), "⚠️");
        return;
    }

    const enforcedAdminNo = isEditing && AppState.tickets[idx]
        ? String(AppState.tickets[idx].adminNo || '').trim()
        : (currentUser.adminNo || deriveOperatorAdminNo(currentUser) || document.getElementById('formAdminNo').value.trim());

    const extraData = isEditing && AppState.tickets[idx] && AppState.tickets[idx].extraData
        ? { ...AppState.tickets[idx].extraData }
        : {};
    if (AppState.settings.customFields) {
        AppState.settings.customFields.forEach(cf => {
            const el = document.getElementById(`customField_${cf.id}`);
            if (el) extraData[cf.id] = el.value.trim();
        });
    }

    const statusVal = document.getElementById('formStatus').value.trim();
    const isClosed = statusVal.toLowerCase() === 'closed';
    const is24hChecked = !isClosed && !!document.getElementById('formIs24Hours').checked;

    const prev24hEnabled = !!(isEditing && AppState.tickets[idx] && (AppState.tickets[idx].is24Hours || (AppState.tickets[idx].extraData && AppState.tickets[idx].extraData.is24Hours)));
    const prevStartedAt = (isEditing && AppState.tickets[idx]?.extraData?.timer24hStartedAt) || null;
    const prevDueAt = (isEditing && AppState.tickets[idx]?.extraData?.timer24hDueAt) || null;
    const prevRemindedAt = (isEditing && AppState.tickets[idx]?.extraData?.timer24hRemindedAt) || null;

    if (is24hChecked) {
        if (!prev24hEnabled || !prevDueAt || !prevStartedAt) {
            const startedNow = Date.now();
            extraData.timer24hStartedAt = startedNow;
            extraData.timer24hDueAt = startedNow + TIMER_24H_DURATION_MS;
            extraData.timer24hRemindedAt = null;
        } else {
            extraData.timer24hStartedAt = prevStartedAt;
            extraData.timer24hDueAt = prevDueAt;
            extraData.timer24hRemindedAt = prevRemindedAt;
        }
        extraData.is24Hours = true;
    } else {
        extraData.is24Hours = false;
        if (isClosed) {
            extraData.timer24hStartedAt = null;
            extraData.timer24hDueAt = null;
            extraData.timer24hRemindedAt = null;
        }
    }

    const refNoTrimmed = document.getElementById('formReferralNo').value.trim();
    const newTicket = {
        rowIndex: isEditing && AppState.tickets[idx] ? AppState.tickets[idx].rowIndex : null,
        _sheetName: isEditing && AppState.tickets[idx] ? (AppState.tickets[idx]._sheetName || '') : undefined,
        _origReferralNo: isEditing && AppState.tickets[idx] ? (AppState.tickets[idx].referralNo || '') : undefined,
        adminNo: enforcedAdminNo,
        platform: document.getElementById('formPlatform').value.trim(),
        referralNo: refNoTrimmed,
        dateReceived: isoToMMDDYYYY(document.getElementById('formDateReceived').value),
        category: (document.getElementById('formCategorySearch')?.value || '').trim(),
        ticketType: document.getElementById('formTicketType').value.trim(),
        inquiryComplaint: (document.getElementById('formInquiryComplaint')?.value || '').trim(),
        complainantName: document.getElementById('formComplainantName').value.trim(),
        ticketDetails: document.getElementById('formTicketDetails').value.trim(),
        responseDetails: document.getElementById('formResponseDetails').value.trim(),
        actionTaken: document.getElementById('formActionTaken').value.trim(),
        status: statusVal,
        remarks: document.getElementById('formRemarks').value.trim(),
        is24Hours: is24hChecked,
        extraData
    };

    if (!isEditing) {
        const newExactSig = buildTicketExactSignature(newTicket);
        const exactDup = AppState.tickets.find(item => buildTicketExactSignature(item) === newExactSig);
        if (exactDup) {
            showSystemAlert(
                "Duplicate Ticket Blocked",
                `An identical ticket (1:1 from Admin No. through Remarks) already exists (${exactDup.referralNo || 'No Ref #'} on ${formatCleanDate(exactDup.dateReceived) || '—'}). Duplicate entry prevented.`,
                "🛑"
            );
            return;
        }
    }

    const compTrimmed = String(newTicket.complainantName || '').trim().toLowerCase();
    const catTrimmed = String(newTicket.category || '').trim().toLowerCase();
    if (compTrimmed && catTrimmed) {
        const sameConcernIdx = AppState.tickets.findIndex((item, i) => {
            if (isEditing && i === idx) return false;
            const itemComp = String(item?.complainantName || '').trim().toLowerCase();
            const itemCat = String(item?.category || '').trim().toLowerCase();
            return itemComp === compTrimmed && itemCat === catTrimmed;
        });
        if (sameConcernIdx !== -1) {
            const existing = AppState.tickets[sameConcernIdx];
            pendingTicketSubmission = { newTicket, isEditing, idx };
            document.getElementById('dupExistingInfo').innerHTML = `
                <div class="text-amber-300 font-bold mb-1">⚠️ Existing Complainant with Same Concern Found</div>
                <strong>Complainant:</strong> ${escapeHtml(existing.complainantName || '—')}<br>
                <strong>Same Category / Concern:</strong> <span class="text-sky-300 font-semibold">${escapeHtml(existing.category || '—')}</span><br>
                <strong>Existing Ticket #:</strong> <span class="font-mono text-amber-300">${escapeHtml(existing.referralNo || '—')}</span><br>
                <strong>Date Received:</strong> <span class="font-mono">${escapeHtml(existing.dateReceived || '—')}</span><br>
                <strong>Status:</strong> ${escapeHtml(existing.status || '—')}
            `;
            document.getElementById('duplicateWarningModal').style.display = 'flex';
            return;
        }
    }

    if (!isEditing && refNoTrimmed) {
        const dupIdx = AppState.tickets.findIndex(item => String(item.referralNo || '').trim().toLowerCase() === refNoTrimmed.toLowerCase());
        if (dupIdx !== -1) {
            const existing = AppState.tickets[dupIdx];
            pendingTicketSubmission = { newTicket, isEditing, idx };
            document.getElementById('dupExistingInfo').innerHTML = `
                <strong>Existing Ticket #:</strong> <span class="font-mono text-amber-300">${escapeHtml(existing.referralNo)}</span><br>
                <strong>Complainant:</strong> ${escapeHtml(existing.complainantName || '—')}<br>
                <strong>Date Received:</strong> <span class="font-mono">${escapeHtml(existing.dateReceived || '—')}</span><br>
                <strong>Status:</strong> ${escapeHtml(existing.status || '—')}
            `;
            document.getElementById('duplicateWarningModal').style.display = 'flex';
            return;
        }
    }

    commitTicketSubmission(newTicket, isEditing, idx);
}

function cancelDuplicateTicket() {
    pendingTicketSubmission = null;
    document.getElementById('duplicateWarningModal').style.display = 'none';
}

function proceedWithDuplicateTicket() {
    const sub = pendingTicketSubmission;
    pendingTicketSubmission = null;
    document.getElementById('duplicateWarningModal').style.display = 'none';
    if (!sub) return;
    commitTicketSubmission(sub.newTicket, sub.isEditing, sub.idx);
}


function getPendingTicketEditsList() {
    if (!Array.isArray(AppState.settings.pendingTicketEdits)) {
        AppState.settings.pendingTicketEdits = [];
    }
    return AppState.settings.pendingTicketEdits;
}

function getTicketApprovalKey(t) {
    if (!t) return '';
    return `${String(t.referralNo || '').trim().toLowerCase()}|${String(t.dateReceived || '').trim()}|${String(t.adminNo || '').trim().toLowerCase()}`;
}

function hasPendingEditForTicket(t) {
    const key = getTicketApprovalKey(t);
    const rIdx = t && t.rowIndex ? Number(t.rowIndex) : null;
    return getPendingTicketEditsList().some(req =>
        (rIdx && req.rowIndex && Number(req.rowIndex) === rIdx) ||
        (key && req.ticketKey === key)
    );
}

function buildPendingEditDiffSummary(orig, prop) {
    if (!orig || !prop) return 'Ticket details updated';
    const fields = [
        ['platform', 'Platform'],
        ['referralNo', 'Ticket No.'],
        ['dateReceived', 'Date'],
        ['category', 'Category'],
        ['ticketType', 'Type'],
        ['inquiryComplaint', 'Inquiry/Complaint'],
        ['complainantName', 'Complainant'],
        ['ticketDetails', 'Details of Ticket'],
        ['responseDetails', 'Response'],
        ['actionTaken', 'Action Taken'],
        ['status', 'Status'],
        ['remarks', 'Remarks']
    ];
    const diffs = [];
    fields.forEach(([k, label]) => {
        const v1 = String(orig[k] || '').trim();
        const v2 = String(prop[k] || '').trim();
        if (v1 !== v2) {
            const s1 = v1.length > 40 ? v1.slice(0, 40) + '...' : (v1 || '—');
            const s2 = v2.length > 40 ? v2.slice(0, 40) + '...' : (v2 || '—');
            diffs.push(`<span class="text-slate-400">${escapeHtml(label)}:</span> <span class="text-rose-300 line-through">${escapeHtml(s1)}</span> → <span class="text-emerald-300 font-semibold">${escapeHtml(s2)}</span>`);
        }
    });
    return diffs.length > 0 ? diffs.join(' &bull; ') : 'Minor update';
}


let seenPendingEditIds = new Set();
let seenDecisionNotifIds = new Set();

function getReadDecisionNotifIdsSet() {
    const uname = String(currentUser && currentUser.username || 'user').trim().toLowerCase();
    try {
        const raw = localStorage.getItem('LTO_READ_DECISIONS_' + uname);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr)) return new Set(arr);
        }
    } catch (e) {}
    return new Set();
}

function addReadDecisionNotifIds(ids) {
    const uname = String(currentUser && currentUser.username || 'user').trim().toLowerCase();
    const set = getReadDecisionNotifIdsSet();
    ids.forEach(id => { if (id) set.add(id); });
    try {
        localStorage.setItem('LTO_READ_DECISIONS_' + uname, JSON.stringify(Array.from(set).slice(-200)));
    } catch (e) {}
}

function getEditApprovalNotificationsList() {
    if (!Array.isArray(AppState.settings.editApprovalNotifications)) {
        AppState.settings.editApprovalNotifications = [];
    }
    const merged = [];
    const seen = new Set();
    const readSet = getReadDecisionNotifIdsSet();

    (AppState.tickets || []).forEach(t => {
        const dec = t && t.extraData && t.extraData.lastEditDecision;
        if (dec && dec.id && !seen.has(dec.id)) {
            seen.add(dec.id);
            merged.push({ ...dec, read: !!dec.read || readSet.has(dec.id) });
        }
    });

    AppState.settings.editApprovalNotifications.forEach(n => {
        if (n && n.id && !seen.has(n.id)) {
            seen.add(n.id);
            merged.push({ ...n, read: !!n.read || readSet.has(n.id) });
        }
    });

    return merged;
}

function getMyApprovalNotifications() {
    const myUsername = String(currentUser.username || '').trim().toLowerCase();
    const myAdminNo = String(currentUser.adminNo || deriveOperatorAdminNo(currentUser) || '').trim().toLowerCase();
    return getEditApprovalNotificationsList().filter(n => {
        const tUser = String(n.targetUsername || '').trim().toLowerCase();
        const tAdmin = String(n.targetAdminNo || '').trim().toLowerCase();
        return (myUsername && tUser === myUsername) || (myAdminNo && tAdmin === myAdminNo);
    });
}

function toggleNotificationDropdown() {
    const dd = document.getElementById('notificationDropdown');
    const bell = document.getElementById('btnNotificationBell');
    if (!dd) return;
    const willOpen = dd.classList.contains('hidden');
    if (willOpen) {
        renderNotificationBellUI();
        dd.style.left = '';
        dd.style.right = '';
        dd.classList.remove('hidden');
        if (bell) {
            const bellRect = bell.getBoundingClientRect();
            const ddWidth = Math.min(384, window.innerWidth - 16);
            const idealLeft = bellRect.right - ddWidth;
            const clampedLeft = Math.max(8, Math.min(idealLeft, window.innerWidth - ddWidth - 8));
            const offsetLeft = clampedLeft - bellRect.left;
            dd.style.right = 'auto';
            dd.style.left = offsetLeft + 'px';
            dd.style.width = ddWidth + 'px';
        }
    } else {
        dd.classList.add('hidden');
    }
}

function closeNotificationDropdown() {
    const dd = document.getElementById('notificationDropdown');
    if (dd) dd.classList.add('hidden');
}

document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('notificationBellWrapper');
    const dd = document.getElementById('notificationDropdown');
    if (wrapper && dd && !dd.classList.contains('hidden') && !wrapper.contains(e.target)) {
        dd.classList.add('hidden');
    }
});

async function markApprovalNotificationRead(notifId) {
    addReadDecisionNotifIds([notifId]);
    const list = (AppState.settings.editApprovalNotifications || []).map(n =>
        n && n.id === notifId ? { ...n, read: true } : n
    );
    AppState.settings.editApprovalNotifications = list;
    persistLocalSettingsCache();
    renderNotificationBellUI();
    if (isSuperAdmin() || isAdminTL() || canUserAccessSettings()) {
        saveAllSettingsToCloud(true);
    }
}

const READ_FOLLOWUP_NOTIFS_KEY = "LTO_READ_FOLLOWUP_NOTIFS_2026";

function getReadFollowupNotifKeysSet() {
    try {
        const raw = localStorage.getItem(READ_FOLLOWUP_NOTIFS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
        return new Set();
    }
}

function addReadFollowupNotifKeys(keys) {
    const set = getReadFollowupNotifKeysSet();
    (keys || []).forEach(k => { if (k) set.add(String(k)); });
    try {
        localStorage.setItem(READ_FOLLOWUP_NOTIFS_KEY, JSON.stringify(Array.from(set).slice(-300)));
    } catch (e) {}
}

function getFollowupNotifKey(type, ticket, extraVal) {
    const ref = String(ticket?.referralNo || ticket?.rowIndex || ticket?.complainantName || '').trim().toLowerCase();
    return `${type}|${ref}|${String(extraVal || '')}`;
}

function markFollowupNotificationRead(notifKey) {
    addReadFollowupNotifKeys([notifKey]);
    renderNotificationBellUI();
    render24HourReminderBanner();
    renderEndorsementOverdueBanner();
}

async function markAllApprovalNotificationsRead() {
    const myNotifs = getMyApprovalNotifications();
    const ids = myNotifs.map(n => n.id).filter(Boolean);
    addReadDecisionNotifIds(ids);
    const idSet = new Set(ids);
    AppState.settings.editApprovalNotifications = (AppState.settings.editApprovalNotifications || []).map(n =>
        n && idSet.has(n.id) ? { ...n, read: true } : n
    );

    const overdueKeys = getOverdueEndorsedTicketsForCurrentUser().map(({ ticket, info }) =>
        getFollowupNotifKey('ENDORSE', ticket, info.deadlineISO)
    );
    const expired24hKeys = get24HourExpiredTicketsForCurrentUser().map(({ ticket, dueMs }) =>
        getFollowupNotifKey('24H', ticket, dueMs)
    );
    addReadFollowupNotifKeys([...overdueKeys, ...expired24hKeys]);

    persistLocalSettingsCache();
    renderNotificationBellUI();
    render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    if (isSuperAdmin() || isAdminTL() || canUserAccessSettings()) {
        saveAllSettingsToCloud(true);
    }
    showToast("All notifications marked as read.");
}

function checkIncomingNotificationsPopup() {
    const isPrivileged = isSuperAdmin() || isAdminTL();
    if (isPrivileged) {
        const pendingList = getPendingTicketEditsList();
        pendingList.forEach(req => {
            if (req.id && !seenPendingEditIds.has(req.id)) {
                seenPendingEditIds.add(req.id);
                showToast(`⏳ New ticket edit for approval: #${req.referralNo || 'N/A'} (${req.requestedByName || req.requestedByUsername})`);
            }
        });
    } else {
        const myNotifs = getMyApprovalNotifications();
        myNotifs.forEach(n => {
            if (!n.read && n.id && !seenDecisionNotifIds.has(n.id)) {
                seenDecisionNotifIds.add(n.id);
                if (n.decision === 'disapproved') {
                    showToast(`❌ Your edit for Ticket #${n.referralNo || 'N/A'} was DISAPPROVED.`);
                } else if (n.decision === 'approved') {
                    showToast(`✅ Your edit for Ticket #${n.referralNo || 'N/A'} was APPROVED.`);
                }
            }
        });
    }
}

function renderNotificationBellUI() {
    const badge = document.getElementById('notificationBellBadge');
    const listEl = document.getElementById('notificationDropdownList');
    const markAllBtn = document.getElementById('btnMarkAllNotifsRead');
    const isPrivileged = isSuperAdmin() || isAdminTL();

    const pendingList = getPendingTicketEditsList();
    const myNotifs = getMyApprovalNotifications().slice().sort((a, b) => new Date(b.decidedAt || 0) - new Date(a.decidedAt || 0));
    const unreadMyNotifs = myNotifs.filter(n => !n.read);
    const readFollowupSet = getReadFollowupNotifKeysSet();
    const overdueEndorsed = getOverdueEndorsedTicketsForCurrentUser();
    const expired24hList = get24HourExpiredTicketsForCurrentUser();

    const unreadOverdueCount = overdueEndorsed.filter(({ ticket, info }) => !readFollowupSet.has(getFollowupNotifKey('ENDORSE', ticket, info.deadlineISO))).length;
    const unread24hCount = expired24hList.filter(({ ticket, dueMs }) => !readFollowupSet.has(getFollowupNotifKey('24H', ticket, dueMs))).length;
    const unreadFollowupsTotal = unreadOverdueCount + unread24hCount;

    const unreadCount = (isPrivileged ? pendingList.length : unreadMyNotifs.length) + unreadFollowupsTotal;

    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = String(unreadCount);
            badge.classList.remove('hidden');
        } else {
            badge.textContent = '0';
            badge.classList.add('hidden');
        }
    }

    if (markAllBtn) {
        const hasAnyMarkable = (!isPrivileged && unreadMyNotifs.length > 0) || unreadFollowupsTotal > 0;
        markAllBtn.classList.toggle('hidden', !hasAnyMarkable);
    }

    if (!listEl) return;

    const overdueHtml = overdueEndorsed.map(({ ticket, idx, info }) => {
        const fKey = getFollowupNotifKey('ENDORSE', ticket, info.deadlineISO);
        const isRead = readFollowupSet.has(fKey);
        return `
        <div class="${isRead ? 'opacity-65 border-slate-800 bg-slate-950/50' : 'border-rose-500/60 bg-rose-950/50'} border rounded-lg p-2.5 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
                <span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-200 border border-rose-500/40 text-[10px] font-extrabold">🚨 OVERDUE ENDORSEMENT</span>
                <span class="font-mono font-bold text-amber-300">#${escapeHtml(ticket.referralNo || 'N/A')}</span>
            </div>
            <p class="text-[11px] text-slate-200">
                <strong>${escapeHtml(ticket.complainantName || 'Complainant')}</strong> — Due <span class="font-mono font-bold text-rose-300">${escapeHtml(info.deadlineDisplay)}</span> (${info.daysOverdue} day${info.daysOverdue > 1 ? 's' : ''} overdue).
            </p>
            <div class="flex items-center justify-between gap-2 pt-1 border-t border-rose-800/50">
                <span class="text-[10px] text-slate-400">${escapeHtml(ticket.adminNo || '')} • ${escapeHtml(ticket.actionTaken || '')}</span>
                <div class="flex items-center gap-1.5">
                    ${!isRead ? `<button type="button" onclick="markFollowupNotificationRead('${escapeHtml(fKey)}')" class="text-[10px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer">Mark read</button>` : '<span class="text-[10px] text-slate-500">Read</span>'}
                    <button type="button" onclick="markFollowupNotificationRead('${escapeHtml(fKey)}'); closeNotificationDropdown(); openViewTicketModal(${idx});" class="px-2 py-0.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-bold cursor-pointer">👁️ View</button>
                </div>
            </div>
        </div>
    `;
    }).join('');

    const expired24hHtml = expired24hList.map(({ ticket, idx, dueMs, elapsedLabel }) => {
        const fKey = getFollowupNotifKey('24H', ticket, dueMs);
        const isRead = readFollowupSet.has(fKey);
        return `
        <div class="${isRead ? 'opacity-65 border-slate-800 bg-slate-950/50' : 'border-amber-500/60 bg-amber-950/40'} border rounded-lg p-2.5 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
                <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40 text-[10px] font-extrabold">⏰ 24H EXPIRED</span>
                <span class="font-mono font-bold text-amber-300">#${escapeHtml(ticket.referralNo || 'N/A')}</span>
            </div>
            <p class="text-[11px] text-slate-200">
                <strong>${escapeHtml(ticket.complainantName || 'Complainant')}</strong> — 24-hour follow-up timer expired (<span class="font-mono font-bold text-amber-300">${escapeHtml(elapsedLabel)}</span>).
            </p>
            <div class="flex items-center justify-between gap-2 pt-1 border-t border-amber-800/40">
                <span class="text-[10px] text-slate-400">${escapeHtml(ticket.adminNo || '')} • ${escapeHtml(ticket.actionTaken || '')}</span>
                <div class="flex items-center gap-1.5">
                    ${!isRead ? `<button type="button" onclick="markFollowupNotificationRead('${escapeHtml(fKey)}')" class="text-[10px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer">Mark read</button>` : '<span class="text-[10px] text-slate-500">Read</span>'}
                    <button type="button" onclick="markFollowupNotificationRead('${escapeHtml(fKey)}'); closeNotificationDropdown(); openViewTicketModal(${idx});" class="px-2 py-0.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-bold cursor-pointer">👁️ View</button>
                </div>
            </div>
        </div>
    `;
    }).join('');

    if (isPrivileged) {
        if (pendingList.length === 0 && overdueEndorsed.length === 0 && expired24hList.length === 0) {
            listEl.innerHTML = `<p class="text-center text-slate-400 italic py-6">No pending notifications.</p>`;
            return;
        }
        listEl.innerHTML = overdueHtml + expired24hHtml + pendingList.map(req => `
            <div class="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="font-mono font-bold text-amber-300">#${escapeHtml(req.referralNo || 'N/A')}</span>
                    <span class="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-bold">${escapeHtml(req.requestedByName || req.requestedByUsername || 'Admin')}</span>
                </div>
                <div class="text-[11px] leading-relaxed break-words">${buildPendingEditDiffSummary(req.originalTicket, req.proposedTicket)}</div>
                <div class="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                    <span class="text-[10px] text-slate-500">${escapeHtml(req.requestedAt ? new Date(req.requestedAt).toLocaleString() : '')}</span>
                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="closeNotificationDropdown(); openApprovalDiffModal('pending', '${escapeHtml(req.id)}');" class="px-2.5 py-1 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-extrabold cursor-pointer">👁️ View</button>
                        <button type="button" onclick="approvePendingTicketEdit('${escapeHtml(req.id)}')" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-extrabold cursor-pointer">✅ Approve</button>
                        <button type="button" onclick="rejectPendingTicketEdit('${escapeHtml(req.id)}')" class="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 text-white rounded text-[10px] font-extrabold cursor-pointer">❌ Disapprove</button>
                    </div>
                </div>
            </div>
        `).join('');
    } else {
        const myUsername = String(currentUser.username || '').trim().toLowerCase();
        const myPending = pendingList.filter(req => String(req.requestedByUsername || '').trim().toLowerCase() === myUsername);

        if (myNotifs.length === 0 && myPending.length === 0 && overdueEndorsed.length === 0 && expired24hList.length === 0) {
            listEl.innerHTML = `<p class="text-center text-slate-400 italic py-6">No notifications yet.</p>`;
            return;
        }

        const decisionsHtml = myNotifs.map(n => {
            const isApproved = n.decision === 'approved';
            const badgeCls = isApproved
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/40';
            const statusText = isApproved ? '✅ APPROVED' : '❌ DISAPPROVED';
            const unreadStyle = n.read ? 'opacity-65 border-slate-800' : 'border-amber-500/50 bg-slate-950';
            return `
                <div class="border ${unreadStyle} rounded-lg p-2.5 space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-1.5 py-0.5 rounded border text-[10px] font-extrabold ${badgeCls}">${statusText}</span>
                        <span class="font-mono font-bold text-amber-300">#${escapeHtml(n.referralNo || 'N/A')}</span>
                    </div>
                    <p class="text-[11px] text-slate-200">
                        Your edit request for Ticket <strong>#${escapeHtml(n.referralNo || 'N/A')}</strong> was <strong>${isApproved ? 'approved' : 'not approved (disapproved)'}</strong> by ${escapeHtml(n.decidedBy || 'AdminTL / Super Admin')}.
                    </p>
                    <div class="flex items-center justify-between text-[10px] text-slate-500">
                        <span>${escapeHtml(n.decidedAt ? new Date(n.decidedAt).toLocaleString() : '')}</span>
                        ${!n.read ? `<button type="button" onclick="markApprovalNotificationRead('${escapeHtml(n.id)}')" class="text-sky-400 hover:text-sky-300 font-bold cursor-pointer">Mark read</button>` : '<span>Read</span>'}
                    </div>
                </div>
            `;
        }).join('');

        const pendingHtml = myPending.map(req => `
            <div class="border border-slate-800 bg-slate-950/60 rounded-lg p-2.5 space-y-1">
                <div class="flex items-center justify-between gap-2">
                    <span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold">⏳ FOR APPROVAL</span>
                    <span class="font-mono font-bold text-amber-300">#${escapeHtml(req.referralNo || 'N/A')}</span>
                </div>
                <p class="text-[11px] text-slate-400">Awaiting AdminTL / Super Admin approval.</p>
            </div>
        `).join('');

        listEl.innerHTML = overdueHtml + expired24hHtml + decisionsHtml + pendingHtml;
    }
}

function isPendingEditAlreadyDecided(pe) {
    if (!pe || !pe.id) return false;
    const reqAt = pe.requestedAt ? new Date(pe.requestedAt).getTime() : 0;
    const peRef = String(pe.referralNo || '').trim().toLowerCase();
    const notifs = Array.isArray(AppState.settings.editApprovalNotifications) ? AppState.settings.editApprovalNotifications : [];
    for (let i = 0; i < notifs.length; i++) {
        const n = notifs[i];
        if (!n) continue;
        if (n.reqId && n.reqId === pe.id) return true;
        const nRef = String(n.referralNo || '').trim().toLowerCase();
        const decAt = n.decidedAt ? new Date(n.decidedAt).getTime() : 0;
        if (peRef && nRef === peRef && (!reqAt || !decAt || decAt >= reqAt)) return true;
    }
    const matchingTicket = (AppState.tickets || []).find(t =>
        t && ((pe.rowIndex && Number(t.rowIndex) === Number(pe.rowIndex)) || (pe.ticketKey && getTicketApprovalKey(t) === pe.ticketKey))
    );
    if (matchingTicket && matchingTicket.extraData && matchingTicket.extraData.lastEditDecision && !matchingTicket.extraData.pendingEdit) {
        const decAt = matchingTicket.extraData.lastEditDecision.decidedAt ? new Date(matchingTicket.extraData.lastEditDecision.decidedAt).getTime() : 0;
        if (!reqAt || !decAt || decAt >= reqAt) return true;
    }
    return false;
}

function getPendingTicketEditsList() {
    if (!Array.isArray(AppState.settings.pendingTicketEdits)) {
        AppState.settings.pendingTicketEdits = [];
    }
    const merged = [];
    const seenIds = new Set();
    const seenKeys = new Set();

    (AppState.tickets || []).forEach(t => {
        const pe = t && t.extraData && t.extraData.pendingEdit;
        if (pe && pe.id && !isPendingEditAlreadyDecided(pe)) {
            seenIds.add(pe.id);
            if (pe.ticketKey) seenKeys.add(pe.ticketKey);
            merged.push(pe);
        }
    });

    AppState.settings.pendingTicketEdits.forEach(pe => {
        if (pe && pe.id && !seenIds.has(pe.id) && (!pe.ticketKey || !seenKeys.has(pe.ticketKey)) && !isPendingEditAlreadyDecided(pe)) {
            seenIds.add(pe.id);
            if (pe.ticketKey) seenKeys.add(pe.ticketKey);
            merged.push(pe);
        }
    });

    return merged;
}

function getTicketApprovalKey(t) {
    if (!t) return '';
    return `${String(t.referralNo || '').trim().toLowerCase()}|${String(t.dateReceived || '').trim()}|${String(t.adminNo || '').trim().toLowerCase()}`;
}

function hasPendingEditForTicket(t) {
    if (t && t.extraData && t.extraData.pendingEdit) return true;
    const key = getTicketApprovalKey(t);
    const rIdx = t && t.rowIndex ? Number(t.rowIndex) : null;
    return getPendingTicketEditsList().some(req =>
        (rIdx && req.rowIndex && Number(req.rowIndex) === rIdx) ||
        (key && req.ticketKey === key)
    );
}

function buildPendingEditDiffSummary(orig, prop) {
    if (!orig || !prop) return 'Ticket details updated';
    const fields = [
        ['platform', 'Platform'],
        ['referralNo', 'Ticket No.'],
        ['dateReceived', 'Date'],
        ['category', 'Category'],
        ['ticketType', 'Type'],
        ['inquiryComplaint', 'Inquiry/Complaint'],
        ['complainantName', 'Complainant'],
        ['ticketDetails', 'Details of Ticket'],
        ['responseDetails', 'Response'],
        ['actionTaken', 'Action Taken'],
        ['status', 'Status'],
        ['remarks', 'Remarks']
    ];
    const diffs = [];
    fields.forEach(([k, label]) => {
        const v1 = String(orig[k] || '').trim();
        const v2 = String(prop[k] || '').trim();
        if (v1 !== v2) {
            const s1 = v1.length > 40 ? v1.slice(0, 40) + '...' : (v1 || '—');
            const s2 = v2.length > 40 ? v2.slice(0, 40) + '...' : (v2 || '—');
            diffs.push(`<span class="text-slate-400">${escapeHtml(label)}:</span> <span class="text-rose-300 line-through">${escapeHtml(s1)}</span> → <span class="text-emerald-300 font-semibold">${escapeHtml(s2)}</span>`);
        }
    });
    return diffs.length > 0 ? diffs.join(' &bull; ') : 'Minor update';
}

function updateApprovalsTabBadge() {
    const badge = document.getElementById('approvalsTabBadge');
    if (!badge) return;
    const isPrivileged = isSuperAdmin() || isAdminTL();
    const count = isPrivileged ? getPendingTicketEditsList().length : 0;
    if (count > 0) {
        badge.textContent = String(count);
        badge.classList.remove('hidden');
    } else {
        badge.textContent = '0';
        badge.classList.add('hidden');
    }
}

function buildCompactTicketSnapshot_(t) {
    if (!t || typeof t !== 'object') return null;
    const clip = (v, maxLen) => {
        const s = String(v || '');
        return s.length > maxLen ? s.slice(0, maxLen) + '...' : s;
    };
    return {
        adminNo: clip(t.adminNo, 80),
        platform: clip(t.platform, 80),
        referralNo: clip(t.referralNo, 120),
        dateReceived: clip(t.dateReceived, 40),
        category: clip(t.category, 160),
        ticketType: clip(t.ticketType, 160),
        inquiryComplaint: clip(t.inquiryComplaint, 40),
        complainantName: clip(t.complainantName, 200),
        ticketDetails: clip(t.ticketDetails, 1200),
        responseDetails: clip(t.responseDetails, 1200),
        actionTaken: clip(t.actionTaken, 200),
        status: clip(t.status, 80),
        remarks: clip(t.remarks, 500)
    };
}

function renderApprovalsTabView() {
    updateApprovalsTabBadge();
    const pendingContainer = document.getElementById('approvalsPendingListContainer');
    const historyBody = document.getElementById('approvalsHistoryTableBody');
    const cntPending = document.getElementById('apvPendingCount');
    const cntApproved = document.getElementById('apvApprovedCount');
    const cntDisapproved = document.getElementById('apvDisapprovedCount');
    const filterEl = document.getElementById('approvalsHistoryFilter');
    const filterVal = filterEl ? filterEl.value : 'all';

    const pendingList = getPendingTicketEditsList();
    const allHistory = getEditApprovalNotificationsList().slice().sort((a, b) => new Date(b.decidedAt || 0) - new Date(a.decidedAt || 0));
    const approvedTotal = allHistory.filter(h => h && h.decision === 'approved').length;
    const disapprovedTotal = allHistory.filter(h => h && h.decision === 'disapproved').length;

    if (cntPending) cntPending.textContent = String(pendingList.length);
    if (cntApproved) cntApproved.textContent = String(approvedTotal);
    if (cntDisapproved) cntDisapproved.textContent = String(disapprovedTotal);

    if (pendingContainer) {
        if (pendingList.length === 0) {
            pendingContainer.innerHTML = `<div class="bg-slate-950/60 border border-slate-800 rounded-xl p-6 text-center text-xs text-slate-400 italic">No pending ticket edit requests for approval.</div>`;
        } else {
            pendingContainer.innerHTML = pendingList.map(req => `
                <div class="bg-slate-950/85 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div class="space-y-1.5 min-w-0 flex-1">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold">⏳ FOR APPROVAL</span>
                            <span class="font-mono font-bold text-amber-300">#${escapeHtml(req.referralNo || 'N/A')}</span>
                            <span class="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 text-[10px] font-bold">${escapeHtml(req.requestedByName || req.requestedByUsername || 'Admin')}</span>
                            <span class="text-[10px] text-slate-500">${escapeHtml(req.requestedAt ? new Date(req.requestedAt).toLocaleString() : '')}</span>
                        </div>
                        <div class="text-[11px] leading-relaxed break-words">${buildPendingEditDiffSummary(req.originalTicket, req.proposedTicket)}</div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
                        <button type="button" onclick="openApprovalDiffModal('pending', '${escapeHtml(req.id)}')" class="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white rounded-lg text-[11px] font-extrabold cursor-pointer">👁️ View</button>
                        <button type="button" onclick="approvePendingTicketEdit('${escapeHtml(req.id)}')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-extrabold cursor-pointer">✅ Approve</button>
                        <button type="button" onclick="rejectPendingTicketEdit('${escapeHtml(req.id)}')" class="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-700/60 rounded-lg text-[11px] font-bold cursor-pointer">❌ Disapprove</button>
                    </div>
                </div>
            `).join('');
        }
    }

    if (historyBody) {
        const filteredHistory = allHistory.filter(h => {
            if (!h) return false;
            if (filterVal === 'approved') return h.decision === 'approved';
            if (filterVal === 'disapproved') return h.decision === 'disapproved';
            return true;
        });
        if (filteredHistory.length === 0) {
            historyBody.innerHTML = `<tr><td colspan="7" class="text-center py-6 text-xs text-slate-400 italic">No approval history records yet.</td></tr>`;
        } else {
            historyBody.innerHTML = filteredHistory.map(h => {
                const isApproved = h.decision === 'approved';
                const badgeCls = isApproved
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40';
                const diffHtml = (h.originalTicket && h.proposedTicket)
                    ? buildPendingEditDiffSummary(h.originalTicket, h.proposedTicket)
                    : (h.diffSummaryHtml || 'Ticket edit decision recorded');
                const hasSnap = !!(h.originalTicket || h.proposedTicket);
                return `
                    <tr>
                        <td class="whitespace-nowrap text-[11px] text-slate-300">${escapeHtml(h.decidedAt ? new Date(h.decidedAt).toLocaleString() : '—')}</td>
                        <td class="whitespace-nowrap font-mono font-bold text-amber-300">#${escapeHtml(h.referralNo || 'N/A')}</td>
                        <td class="whitespace-nowrap text-[11px] text-sky-300 font-semibold">${escapeHtml(h.requestedByName || h.targetUsername || h.targetAdminNo || 'Admin')}</td>
                        <td class="whitespace-nowrap"><span class="px-2 py-0.5 rounded border text-[10px] font-extrabold ${badgeCls}">${isApproved ? '✅ APPROVED' : '❌ DISAPPROVED'}</span></td>
                        <td class="whitespace-nowrap text-[11px] text-slate-200">${escapeHtml(h.decidedBy || 'AdminTL / Super Admin')}</td>
                        <td class="text-[11px] max-w-xs"><div class="cell-clamp-2">${diffHtml}</div></td>
                        <td class="whitespace-nowrap">
                            ${hasSnap
                                ? `<button type="button" onclick="openApprovalDiffModal('history', '${escapeHtml(h.id)}')" class="px-2.5 py-1 bg-sky-700 hover:bg-sky-600 text-white rounded text-[10px] font-bold cursor-pointer">👁️ View</button>`
                                : `<span class="text-[10px] text-slate-500">—</span>`
                            }
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }
}

function openApprovalDiffModal(sourceType, itemId) {
    const modal = document.getElementById('modalViewApprovalDiff');
    const titleEl = document.getElementById('apvDiffModalTitle');
    const subEl = document.getElementById('apvDiffModalSubtitle');
    const bodyEl = document.getElementById('apvDiffModalBody');
    const actionsEl = document.getElementById('apvDiffModalActions');
    if (!modal || !bodyEl) return;

    let item = null;
    if (sourceType === 'pending') {
        item = getPendingTicketEditsList().find(r => r && r.id === itemId);
    } else {
        item = getEditApprovalNotificationsList().find(h => h && h.id === itemId);
    }
    if (!item) {
        showSystemAlert("Not Found", "Could not load this ticket edit comparison.", "ℹ️");
        return;
    }

    const orig = item.originalTicket || {};
    const prop = item.proposedTicket || {};
    const refNo = item.referralNo || prop.referralNo || orig.referralNo || 'N/A';

    if (titleEl) {
        titleEl.textContent = sourceType === 'pending'
            ? `For Approval — Ticket #${refNo}`
            : `History (${String(item.decision || '').toUpperCase()}) — Ticket #${refNo}`;
    }
    if (subEl) {
        const who = item.requestedByName || item.requestedByUsername || item.targetUsername || item.targetAdminNo || 'Admin';
        const when = sourceType === 'pending'
            ? (item.requestedAt ? `Requested: ${new Date(item.requestedAt).toLocaleString()}` : '')
            : (item.decidedAt ? `Decided by ${item.decidedBy || 'AdminTL / Super Admin'} on ${new Date(item.decidedAt).toLocaleString()}` : '');
        subEl.textContent = `Requested by: ${who}${when ? ' • ' + when : ''}`;
    }

    const fields = [
        ['adminNo', 'Admin No.'],
        ['platform', 'Platform'],
        ['referralNo', 'Referral / Ticket No.'],
        ['dateReceived', 'Date Received'],
        ['category', 'Category'],
        ['ticketType', 'Type of Ticket'],
        ['inquiryComplaint', 'Inquiry / Complaint'],
        ['complainantName', 'Name of Complainant'],
        ['ticketDetails', 'Details of Ticket'],
        ['responseDetails', 'Details of Response'],
        ['actionTaken', 'Action Taken'],
        ['status', 'Status'],
        ['remarks', 'Remarks']
    ];

    const rowsHtml = fields.map(([key, label]) => {
        const vOrig = String(orig[key] ?? '').trim();
        const vProp = String(prop[key] ?? '').trim();
        const changed = vOrig !== vProp;
        const rowCls = changed ? 'border-amber-500/50 bg-amber-950/15' : 'border-slate-800 bg-slate-950/50';
        return `
            <div class="border ${rowCls} rounded-xl p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-extrabold uppercase tracking-wide ${changed ? 'text-amber-300' : 'text-slate-400'}">${escapeHtml(label)}</span>
                    ${changed
                        ? `<span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-extrabold">CHANGED</span>`
                        : `<span class="text-[9px] text-slate-500 font-semibold">Unchanged</span>`
                    }
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    <div class="rounded-lg border ${changed ? 'border-rose-500/40 bg-rose-950/20' : 'border-slate-800 bg-slate-900/60'} p-2.5">
                        <div class="text-[9px] font-bold uppercase tracking-wider ${changed ? 'text-rose-300' : 'text-slate-500'} mb-1">Current Version</div>
                        <div class="whitespace-pre-wrap break-words text-slate-200">${escapeHtml(vOrig || '—')}</div>
                    </div>
                    <div class="rounded-lg border ${changed ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-slate-800 bg-slate-900/60'} p-2.5">
                        <div class="text-[9px] font-bold uppercase tracking-wider ${changed ? 'text-emerald-300' : 'text-slate-500'} mb-1">For Approval (Edited Version)</div>
                        <div class="whitespace-pre-wrap break-words text-white">${escapeHtml(vProp || '—')}</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    bodyEl.innerHTML = rowsHtml;

    if (actionsEl) {
        if (sourceType === 'pending' && (isSuperAdmin() || isAdminTL())) {
            actionsEl.innerHTML = `
                <button type="button" onclick="approvePendingTicketEdit('${escapeHtml(item.id)}'); closeApprovalDiffModal();" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-extrabold cursor-pointer">✅ Approve</button>
                <button type="button" onclick="rejectPendingTicketEdit('${escapeHtml(item.id)}'); closeApprovalDiffModal();" class="px-4 py-2 bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-700/60 rounded-lg text-xs font-bold cursor-pointer">❌ Disapprove</button>
            `;
        } else {
            actionsEl.innerHTML = '';
        }
    }

    modal.classList.remove('hidden');
}

function closeApprovalDiffModal() {
    const modal = document.getElementById('modalViewApprovalDiff');
    if (modal) modal.classList.add('hidden');
}

function renderPendingEditApprovalsPanel() {
    renderNotificationBellUI();
    updateApprovalsTabBadge();
    const apvView = document.getElementById('viewApprovals');
    if (apvView && apvView.style.display !== 'none') {
        renderApprovalsTabView();
    }
    // Keep inline panel hidden on the Logs tab so pending approvals live strictly in the "For Approval" tab + notifications
    const panel = document.getElementById('pendingEditApprovalsPanel');
    if (panel) {
        panel.classList.add('hidden');
        panel.innerHTML = '';
    }
}

async function approvePendingTicketEdit(reqId) {
    if (!isSuperAdmin() && !isAdminTL()) {
        showSystemAlert("Access Restricted", "Only AdminTL or Super Admin can approve ticket edits.", "🔒");
        return;
    }
    const list = getPendingTicketEditsList();
    const req = list.find(r => r.id === reqId);
    if (!req) return;

    let targetIdx = AppState.tickets.findIndex(t =>
        (t.extraData && t.extraData.pendingEdit && t.extraData.pendingEdit.id === reqId) ||
        (req.rowIndex && t.rowIndex && Number(t.rowIndex) === Number(req.rowIndex)) ||
        (req.ticketKey && getTicketApprovalKey(t) === req.ticketKey)
    );
    if (targetIdx === -1 && req.originalTicket) {
        targetIdx = AppState.tickets.findIndex(t =>
            String(t.referralNo || '').trim().toLowerCase() === String(req.originalTicket.referralNo || '').trim().toLowerCase() &&
            String(t.dateReceived || '').trim() === String(req.originalTicket.dateReceived || '').trim()
        );
    }

    const decisionObj = {
        id: 'NOTIF_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        reqId: reqId,
        targetUsername: req.requestedByUsername || '',
        targetAdminNo: req.requestedByAdminNo || '',
        requestedByName: req.requestedByName || req.requestedByUsername || '',
        referralNo: req.referralNo || (req.proposedTicket && req.proposedTicket.referralNo) || '',
        decision: 'approved',
        decidedBy: currentUser.name || currentUser.username || 'AdminTL / Super Admin',
        decidedAt: new Date().toISOString(),
        originalTicket: buildCompactTicketSnapshot_(req.originalTicket),
        proposedTicket: buildCompactTicketSnapshot_(req.proposedTicket),
        read: false
    };

    const existingExtra = (targetIdx >= 0 && AppState.tickets[targetIdx] && AppState.tickets[targetIdx].extraData)
        ? { ...AppState.tickets[targetIdx].extraData }
        : {};
    const proposedExtra = (req.proposedTicket && req.proposedTicket.extraData) ? { ...req.proposedTicket.extraData } : {};
    const cleanExtra = { ...existingExtra, ...proposedExtra };
    delete cleanExtra.pendingEdit;
    cleanExtra.lastEditDecision = decisionObj;

    const approvedTicket = {
        ...(req.proposedTicket || {}),
        rowIndex: (targetIdx >= 0 && AppState.tickets[targetIdx]) ? AppState.tickets[targetIdx].rowIndex : req.rowIndex,
        extraData: cleanExtra
    };

    AppState.settings.pendingTicketEdits = (AppState.settings.pendingTicketEdits || []).filter(r => r && r.id !== reqId && (!req.ticketKey || r.ticketKey !== req.ticketKey));
    const notifList = Array.isArray(AppState.settings.editApprovalNotifications) ? AppState.settings.editApprovalNotifications : [];
    notifList.push(decisionObj);
    AppState.settings.editApprovalNotifications = notifList.slice(-15);

    if (targetIdx >= 0) {
        await commitTicketSubmission(approvedTicket, true, targetIdx, true);
    } else {
        await commitTicketSubmission(approvedTicket, false, -1, true);
    }
    await saveAllSettingsToCloud(true);
    try { localStorage.setItem('LTO_REALTIME_SYNC_PING_V1', String(Date.now())); } catch (e) {}
    renderPendingEditApprovalsPanel();
    renderTable();
    showToast(`Approved edit for Ticket #${approvedTicket.referralNo || ''}.`);
}

function rejectPendingTicketEdit(reqId) {
    if (!isSuperAdmin() && !isAdminTL()) {
        showSystemAlert("Access Restricted", "Only AdminTL or Super Admin can disapprove ticket edits.", "🔒");
        return;
    }
    const list = getPendingTicketEditsList();
    const req = list.find(r => r.id === reqId);
    if (!req) return;

    showSystemConfirm(
        "Disapprove Ticket Edit",
        `Disapprove the edit request for Ticket #${req.referralNo || 'N/A'} by ${req.requestedByName || req.requestedByUsername}?`,
        async () => {
            let targetIdx = AppState.tickets.findIndex(t =>
                (t.extraData && t.extraData.pendingEdit && t.extraData.pendingEdit.id === reqId) ||
                (req.rowIndex && t.rowIndex && Number(t.rowIndex) === Number(req.rowIndex)) ||
                (req.ticketKey && getTicketApprovalKey(t) === req.ticketKey)
            );

            const decisionObj = {
                id: 'NOTIF_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                reqId: reqId,
                targetUsername: req.requestedByUsername || '',
                targetAdminNo: req.requestedByAdminNo || '',
                requestedByName: req.requestedByName || req.requestedByUsername || '',
                referralNo: req.referralNo || '',
                decision: 'disapproved',
                decidedBy: currentUser.name || currentUser.username || 'AdminTL / Super Admin',
                decidedAt: new Date().toISOString(),
                originalTicket: buildCompactTicketSnapshot_(req.originalTicket),
                proposedTicket: buildCompactTicketSnapshot_(req.proposedTicket),
                read: false
            };

            AppState.settings.pendingTicketEdits = (AppState.settings.pendingTicketEdits || []).filter(r => r && r.id !== reqId && (!req.ticketKey || r.ticketKey !== req.ticketKey));
            const notifList = Array.isArray(AppState.settings.editApprovalNotifications) ? AppState.settings.editApprovalNotifications : [];
            notifList.push(decisionObj);
            AppState.settings.editApprovalNotifications = notifList.slice(-15);
            await saveAllSettingsToCloud(true);

            if (targetIdx >= 0 && AppState.tickets[targetIdx]) {
                const orig = AppState.tickets[targetIdx];
                const cleanExtra = { ...(orig.extraData || {}) };
                delete cleanExtra.pendingEdit;
                cleanExtra.lastEditDecision = decisionObj;
                const clearedTicket = { ...orig, extraData: cleanExtra };
                await commitTicketSubmission(clearedTicket, true, targetIdx, true);
            }

            renderPendingEditApprovalsPanel();
            renderTable();
            showToast("Ticket edit request disapproved and admin notified.");
        },
        "❌"
    );
}

function isOnlyStatusOrActionTakenChanged(origTicket, newTicket) {
    if (!origTicket || !newTicket) return false;
    const normText = (v) => String(v ?? '').replace(/\r\n|\r/g, '\n').trim();
    const normDate = (v) => {
        const raw = normText(v);
        if (!raw) return '';
        if (typeof formatCleanDate === 'function') {
            const cleaned = formatCleanDate(typeof isoToMMDDYYYY === 'function' ? isoToMMDDYYYY(raw) : raw);
            if (cleaned) return cleaned;
        }
        return raw;
    };
    const caseInsensitiveProtectedFields = ['adminNo', 'platform', 'referralNo', 'category', 'ticketType'];
    for (const field of caseInsensitiveProtectedFields) {
        if (normText(origTicket[field]).toLowerCase() !== normText(newTicket[field]).toLowerCase()) return false;
    }
    const protectedFields = ['complainantName', 'ticketDetails', 'responseDetails'];
    for (const field of protectedFields) {
        if (normText(origTicket[field]) !== normText(newTicket[field])) return false;
    }
    if (normDate(origTicket.dateReceived) !== normDate(newTicket.dateReceived)) return false;

    const customFields = (AppState.settings && Array.isArray(AppState.settings.customFields)) ? AppState.settings.customFields : [];
    const origExtra = origTicket.extraData || {};
    const nextExtra = newTicket.extraData || {};
    for (const cf of customFields) {
        if (!cf || !cf.id) continue;
        if (normText(origExtra[cf.id]) !== normText(nextExtra[cf.id])) return false;
    }
    const isClosedNow = normText(newTicket.status).toLowerCase() === 'closed';
    const statusChanged = normText(origTicket.status).toLowerCase() !== normText(newTicket.status).toLowerCase();
    const prev24h = !!(origTicket.is24Hours || origExtra.is24Hours);
    const next24h = !!(newTicket.is24Hours || nextExtra.is24Hours);
    if (!statusChanged && !isClosedNow && prev24h !== next24h) return false;
    return true;
}

async function commitTicketSubmission(newTicket, isEditing, idx, bypassApproval = false) {
    if (isSavingTicket) return;
    const origTicket = editingTicketOriginalState || ((isEditing && idx >= 0 && AppState.tickets[idx]) ? AppState.tickets[idx] : null);
    const skipApprovalForStatusOrAction = isEditing && !bypassApproval && !isSuperAdmin() && !isAdminTL() && isOnlyStatusOrActionTakenChanged(origTicket, newTicket);
    if (isEditing && !bypassApproval && !skipApprovalForStatusOrAction && !isSuperAdmin() && !isAdminTL()) {
        const targetRowIdx = origTicket && origTicket.rowIndex ? origTicket.rowIndex : (idx >= 0 ? idx + 2 : null);
        newTicket.rowIndex = targetRowIdx;
        const tKey = getTicketApprovalKey(origTicket || newTicket);
        const pendingEditObj = {
            id: 'EDIT_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            ticketKey: tKey,
            rowIndex: targetRowIdx,
            referralNo: newTicket.referralNo || (origTicket && origTicket.referralNo) || '',
            requestedByUsername: currentUser.username || '',
            requestedByName: currentUser.name || currentUser.username || '',
            requestedByAdminNo: currentUser.adminNo || deriveOperatorAdminNo(currentUser) || '',
            requestedAt: new Date().toISOString(),
            originalTicket: origTicket ? { ...origTicket, extraData: { ...(origTicket.extraData || {}) } } : null,
            proposedTicket: { ...newTicket, extraData: { ...(newTicket.extraData || {}) } }
        };
        if (pendingEditObj.originalTicket && pendingEditObj.originalTicket.extraData) {
            delete pendingEditObj.originalTicket.extraData.pendingEdit;
        }
        const list = (AppState.settings.pendingTicketEdits || []).filter(r =>
            !(tKey && r.ticketKey === tKey && String(r.requestedByUsername || '').toLowerCase() === String(currentUser.username || '').toLowerCase())
        );
        list.push(pendingEditObj);
        AppState.settings.pendingTicketEdits = list;
        persistLocalSettingsCache();

        const baseOrig = origTicket ? { ...origTicket } : { ...newTicket };
        const ticketWithPendingFlag = {
            ...baseOrig,
            rowIndex: targetRowIdx,
            extraData: {
                ...(baseOrig.extraData || {}),
                pendingEdit: pendingEditObj
            }
        };

        lastTicketModalDraft = null;
        document.getElementById('ticketModal').style.display = 'none';
        await commitTicketSubmission(ticketWithPendingFlag, true, idx, true);
        await saveAllSettingsToCloud(true);
        renderPendingEditApprovalsPanel();
        renderTable();
        showToast("Edit submitted for AdminTL / Super Admin approval.");
        showSystemAlert("For Approval", "Your ticket edit has been submitted and is awaiting AdminTL or Super Admin approval.", "⏳");
        return;
    }
    isSavingTicket = true;
    const submitBtn = document.querySelector('#ticketModal button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : "Save Ticket Log";
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving...";
    }

    const previousTicketsSnapshot = AppState.tickets.map(item => ({
        ...item,
        extraData: { ...(item.extraData || {}) }
    }));

    try {
        let targetRowIdx = null;
        let pushedExactSig = '';
        if (isEditing && idx >= 0 && AppState.tickets[idx]) {
            const prevTicket = AppState.tickets[idx];
            targetRowIdx = prevTicket.rowIndex || (idx + 2);
            newTicket.rowIndex = targetRowIdx;
            AppState.tickets[idx] = newTicket;
        } else {
            pushedExactSig = buildTicketExactSignature(newTicket);
            if (AppState.tickets.some(item => buildTicketExactSignature(item) === pushedExactSig)) {
                isSavingTicket = false;
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalBtnText;
                }
                document.getElementById('ticketModal').style.display = 'none';
                showToast("Duplicate prevented — identical ticket already exists.");
                return;
            }
            AppState.tickets.push(newTicket);
        }

        lastTicketModalDraft = null;
        enqueuePendingTicketSync(newTicket, isEditing, targetRowIdx, false);
        saveStorage();
        renderTable();
        updateKPIs();
        render24HourReminderBanner();
    renderEndorsementOverdueBanner();
    updateFollowupsBadgeAndView();
        document.getElementById('ticketModal').style.display = 'none';
        updateSyncStatusBadge("syncing");
        showToast(isEditing ? "Ticket updated locally — syncing to cloud..." : "Ticket saved locally — syncing to cloud...");

        // Release UI lock immediately so user can continue working without waiting on Google Apps Script
        isSavingTicket = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }

        const storageKey = isEditing ? LAST_WORKING_UPDATE_ACTION_KEY : LAST_WORKING_ADD_ACTION_KEY;
        const cachedAction = localStorage.getItem(storageKey);
        const actionCandidates = Array.from(new Set(
            (isEditing
                ? [cachedAction, "updateLog", "updateTicket", "update", "editLog", "edit", "saveLog", "save"]
                : [cachedAction, "addLog", "addTicket", "createLog", "createTicket", "create", "add", "insert", "append", "saveLog", "save"]
            ).filter(Boolean)
        ));

        if (!isEditing && activeCloudWriteCount > 0) {
            enqueuePendingTicketSync(newTicket, false, targetRowIdx, true);
            updateSyncStatusBadge("queued");
            return;
        }

        activeCloudWriteCount++;
        lastCloudWriteAt = Date.now();
        ticketCloudWriteChain = ticketCloudWriteChain.then(async () => {
            let lastErrMsg = "";
            let savedInCloud = false;
            try {
                for (const actionName of actionCandidates) {
                    try {
                        const { resData, errMsg } = await sendTicketPayloadToAppsScript(actionName, targetRowIdx, newTicket, 0, 25000);
                        if (!errMsg) {
                            localStorage.setItem(storageKey, actionName);
                            savedInCloud = true;

                            const clientKey = `${String(newTicket.referralNo || '').trim().toLowerCase()}|${String(newTicket.dateReceived || '').trim()}|${String(newTicket.complainantName || '').trim().toLowerCase()}`;
                            removePendingTicketSync(clientKey);

                            if (!isEditing && resData && resData.duplicate === true) {
                                // Remove the optimistic local duplicate since cloud already had this exact 1:1 ticket
                                let removed = false;
                                AppState.tickets = AppState.tickets.filter(item => {
                                    if (!removed && item === newTicket) {
                                        removed = true;
                                        return false;
                                    }
                                    return true;
                                });
                                saveStorage();
                                renderTable();
                                updateKPIs();
                                updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
                                showToast("Duplicate prevented — identical ticket already exists in Google Sheets.");
                                break;
                            }

                            const savedIdx = AppState.tickets.findIndex(item =>
                                String(item.referralNo || '').trim().toLowerCase() === String(newTicket.referralNo || '').trim().toLowerCase() &&
                                String(item.dateReceived || '').trim() === String(newTicket.dateReceived || '').trim()
                            );
                            const savedSheetName = String((resData && resData.sheetName) || (!isEditing && isAutoMonthlyTabsEnabled() ? getMonthlyTabNameFromDate(newTicket.dateReceived) : '')).trim();
                            if (savedSheetName) {
                                if (!availableLogSheets.includes(savedSheetName)) {
                                    availableLogSheets.push(savedSheetName);
                                }
                                if (savedIdx >= 0) {
                                    AppState.tickets[savedIdx]._sheetName = savedSheetName;
                                }

                                renderLogsSheetSelectorUI();
                            }
                            if (savedIdx >= 0 && resData && resData.rowIndex) {
                                AppState.tickets[savedIdx].rowIndex = resData.rowIndex;
                                saveStorage();
                                if (!isEditing && savedSheetName && savedSheetName !== getActiveLogsWorksheetName()) {
                                    fetchFromGoogleSheets();
                                }
                            } else if (!isEditing) {
                                fetchFromGoogleSheets({ skipRender: false });
                            }

                            updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
                            const ticketSyncMsg = isEditing ? "Ticket updated & synced to Google Sheets." : "Ticket saved & synced to Google Sheets.";
                            showToast(ticketSyncMsg);
                            showCloudSyncSuccessBanner("Cloud Sync Successful", ticketSyncMsg);
                            break;
                        }
                        lastErrMsg = errMsg;
                        if (!isUnknownActionErrorMessage(errMsg)) {
                            break;
                        }
                    } catch (networkErr) {
                        lastErrMsg = networkErr && networkErr.message ? networkErr.message : "Network error";
                        if (actionName === cachedAction) {
                            break;
                        }
                    }
                }

                if (!savedInCloud) {
                    enqueuePendingTicketSync(newTicket, isEditing, targetRowIdx);
                    updateSyncStatusBadge("queued");
                    showToast(isEditing ? "Ticket updated locally (queued for Google Sheets sync)." : "Ticket saved locally (queued for Google Sheets sync).");
                    console.warn("Ticket saved locally and queued for background sync:", lastErrMsg || previousTicketsSnapshot.length);
                }
            } finally {
                lastCloudWriteAt = Date.now();
                activeCloudWriteCount = Math.max(0, activeCloudWriteCount - 1);
            }
        }).catch(() => {});
    } finally {
        isSavingTicket = false;
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    }
}

async function deleteTicket(idx) {
    if (typeof globalSearchMemo !== 'undefined') globalSearchMemo.clear();
    const t = AppState.tickets[idx];
    if (!t) return;
    if (!canDeleteTicket(t)) {
        showSystemAlert("Access Restricted", "Only Super Admin or AdminTL can delete ticket logs.", "🔒");
        return;
    }

    showSystemConfirm("Delete Ticket", `Are you sure you want to delete Ticket #${t.referralNo}?`, async () => {
        const targetRowIdx = t.rowIndex || (idx + 2);
        const hadRowIndex = !!t.rowIndex;
        const clientKey = `${String(t.referralNo || '').trim().toLowerCase()}|${String(t.dateReceived || '').trim()}|${String(t.complainantName || '').trim().toLowerCase()}`;
        const wasQueuedAddOnly = !hadRowIndex && loadPendingSyncQueue().some(q => q && q.clientKey === clientKey && !q.isEditing);
        removePendingTicketSync(clientKey);
        markTicketRecentlyDeleted(t);
        cloudTicketMutationSeq++;

        AppState.tickets.splice(idx, 1);
        saveStorage();
        renderTable();
        updateKPIs();
        render24HourReminderBanner();
        renderEndorsementOverdueBanner();
        updateFollowupsBadgeAndView();

        if (typeof activeFlushSyncPromise !== 'undefined' && activeFlushSyncPromise) {
            await Promise.race([
                activeFlushSyncPromise.catch(() => {}),
                new Promise(r => setTimeout(r, 8000))
            ]);
        }
        if (typeof ticketCloudWriteChain !== 'undefined' && ticketCloudWriteChain && typeof ticketCloudWriteChain.then === 'function') {
            await Promise.race([
                ticketCloudWriteChain.catch(() => {}),
                new Promise(r => setTimeout(r, 8000))
            ]);
        }

        const resolvedSheet = (t._sheetName && String(t._sheetName).trim())
            ? String(t._sheetName).trim()
            : (isAutoMonthlyTabsEnabled() && t.dateReceived ? getMonthlyTabNameFromDate(t.dateReceived) : getActiveLogsWorksheetName());
        const deletePayload = {
            action: "deleteLog",
            sheet: resolvedSheet,
            autoMonthlyTabs: isAutoMonthlyTabsEnabled(),
            rowIndex: targetRowIdx,
            row: targetRowIdx,
            referralNo: t.referralNo || "",
            ticketNo: t.referralNo || "",
            dateReceived: t.dateReceived || "",
            complainantName: t.complainantName || "",
            adminNo: t.adminNo || "",
            ticketDetails: t.ticketDetails || ""
        };

        activeCloudWriteCount++;
        lastCloudWriteAt = Date.now();
        updateSyncStatusBadge("syncing");
        try {
            const response = await fetchWithRetry(getActiveSettingsAppsScriptUrl(), {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(deletePayload)
            }, 1);
            const rawText = await response.text();
            let resData = {};
            try { resData = rawText ? JSON.parse(rawText) : {}; } catch (e) { resData = {}; }
            const errMsg = (resData && (resData.error || (resData.success === false && (resData.message || "Delete failed")))) || "";
            if (errMsg) {
                const errLow = errMsg.toLowerCase();
                if (wasQueuedAddOnly && (errLow.includes("not found") || errLow.includes("no log rows"))) {
                    updateSyncStatusBadge(loadPendingSyncQueue().length > 0 ? "queued" : "synced");
                    showToast("Queued ticket removed before cloud insert.");
                    return;
                }
                throw new Error(errMsg);
            }
            if (typeof globalSearchMemo !== 'undefined') globalSearchMemo.clear();
            if (typeof notifyLocalTicketSyncPing === 'function') notifyLocalTicketSyncPing();
            updateSyncStatusBadge((loadPendingSyncQueue().length > 0 || loadPendingDeleteQueue().length > 0) ? "queued" : "synced");
            showToast("Ticket deleted and synced to Google Sheets.");
            showCloudSyncSuccessBanner("Cloud Sync Successful", `Ticket #${t.referralNo || ''} deleted from Google Sheets.`);
        } catch(e) {
            console.warn("Delete cloud sync failed:", e);
            enqueuePendingDeleteSync(deletePayload);
            updateSyncStatusBadge("queued");
            showToast("Ticket removed locally — cloud delete queued for retry.");
            if (typeof window !== 'undefined' && navigator.onLine !== false) {
                setTimeout(() => { flushPendingSyncQueue(true); }, 2000);
            }
        } finally {
            lastCloudWriteAt = Date.now();
            cloudTicketMutationSeq++;
            activeCloudWriteCount = Math.max(0, activeCloudWriteCount - 1);
        }
    });
}

function get24HourDueTimestamp(ticket) {
    if (!ticket) return null;
    const isClosed = String(ticket.status || '').trim().toLowerCase() === 'closed';
    const isEnabled = !isClosed && !!(ticket.is24Hours || (ticket.extraData && ticket.extraData.is24Hours));
    if (!isEnabled) return null;

    const extra = ticket.extraData || {};
    if (extra.timer24hDueAt) {
        const parsedDue = Number(extra.timer24hDueAt);
        if (!isNaN(parsedDue) && parsedDue > 0) return parsedDue;
    }

    const baseDateIso = mmddyyyyToISO(ticket.dateReceived);
    const baseMs = new Date(baseDateIso + "T08:00:00").getTime();
    if (!isNaN(baseMs) && baseMs > 0) {
        return baseMs + TIMER_24H_DURATION_MS;
    }
    return Date.now() + TIMER_24H_DURATION_MS;
}

const DISMISSED_24H_BANNER_KEY = "LTO_DISMISSED_24H_BANNER_2026";
const DISMISSED_ENDORSE_BANNER_KEY = "LTO_DISMISSED_ENDORSE_BANNER_2026";

function getDismissedBannerKeys(storageKey) {
    try {
        const raw = sessionStorage.getItem(storageKey);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
        return new Set();
    }
}

function addDismissedBannerKeys(storageKey, keys) {
    const set = getDismissedBannerKeys(storageKey);
    (keys || []).forEach(k => { if (k) set.add(String(k)); });
    try {
        sessionStorage.setItem(storageKey, JSON.stringify(Array.from(set).slice(-300)));
    } catch (e) {}
}

function dismiss24hBanner() {
    const banner = document.getElementById('reminder24hBanner');
    if (banner) banner.classList.add('hidden');
    const now = Date.now();
    const keys = (AppState.tickets || [])
        .map(t => ({ t, dueMs: get24HourDueTimestamp(t) }))
        .filter(({ dueMs }) => dueMs !== null && now >= dueMs)
        .map(({ t, dueMs }) => getFollowupNotifKey('24H', t, dueMs));
    addDismissedBannerKeys(DISMISSED_24H_BANNER_KEY, keys);
}

function dismissEndorsementOverdueBanner() {
    const banner = document.getElementById('endorsementOverdueBanner');
    if (banner) banner.classList.add('hidden');
    const keys = getOverdueEndorsedTicketsForCurrentUser().map(({ ticket, info }) =>
        getFollowupNotifKey('ENDORSE', ticket, info.deadlineISO)
    );
    addDismissedBannerKeys(DISMISSED_ENDORSE_BANNER_KEY, keys);
}

function render24HourReminderBanner() {
    const banner = document.getElementById('reminder24hBanner');
    const textEl = document.getElementById('reminder24hBannerText');
    if (!banner || !textEl) return;

    if ((AppState.settings?.notifications && AppState.settings.notifications.overdue24hBanner === false) || !isFollowupsTabEnabled()) {
        banner.classList.add('hidden');
        return;
    }

    const readSet = getReadFollowupNotifKeysSet();
    const dismissedSet = getDismissedBannerKeys(DISMISSED_24H_BANNER_KEY);
    const dueNow = get24HourExpiredTicketsForCurrentUser().filter(({ ticket: t, dueMs }) => {
        const k = getFollowupNotifKey('24H', t, dueMs);
        return !readSet.has(k) && !dismissedSet.has(k);
    }).map(x => x.ticket);

    if (dueNow.length > 0) {
        const sampleRefs = dueNow.slice(0, 3).map(t => `#${t.referralNo || 'N/A'}`).join(', ');
        textEl.textContent = `24-Hour Follow-Up Due: ${dueNow.length} pending ticket(s) reached 24 hours (${sampleRefs}${dueNow.length > 3 ? ', ...' : ''}). Please review and update action/status.`;
        banner.classList.remove('hidden');
    } else {
        banner.classList.add('hidden');
    }
}

const seenOverdueEndorseKeys = new Set();

function parseEndorsementDueDateToISO(val) {
    const raw = String(val || '').trim();
    if (!raw) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(raw)) return mmddyyyyToISO(raw);
    const parsed = new Date(raw);
    if (!isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const d = String(parsed.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }
    return '';
}

function getEndorsementDeadlineInfo(ticket) {
    if (!ticket) return null;
    const statusLower = String(ticket.status || '').trim().toLowerCase();
    if (statusLower === 'closed' || statusLower === 'resolved') return null;

    const savedIso = String(ticket.extraData?.endorseDeadlineISO || '').trim();
    const isEndorsedAction = /endorse/i.test(String(ticket.actionTaken || ''));
    if (!savedIso && !isEndorsedAction) return null;

    let deadlineISO = savedIso;
    if (!deadlineISO) {
        const startRaw = formatCleanDate(ticket.dateReceived || '');
        if (!startRaw) return null;
        const dueText = addWorkingDays(startRaw, 20);
        deadlineISO = parseEndorsementDueDateToISO(dueText);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineISO)) return null;

    const todayISO = getTodayISO();
    const isOverdue = todayISO > deadlineISO;
    let daysOverdue = 0;
    if (isOverdue) {
        const todayMs = new Date(todayISO + 'T00:00:00').getTime();
        const dueMs = new Date(deadlineISO + 'T00:00:00').getTime();
        daysOverdue = Math.max(1, Math.round((todayMs - dueMs) / (1000 * 60 * 60 * 24)));
    }
    return {
        isOverdue,
        deadlineISO,
        deadlineDisplay: isoToMMDDYYYY(deadlineISO),
        daysOverdue
    };
}

function getOverdueEndorsedTicketsForCurrentUser() {
    const isPrivileged = typeof isSuperAdmin === 'function' && isSuperAdmin();
    const out = [];
    (AppState.tickets || []).forEach((t, idx) => {
        if (!isPrivileged && !isTicketOwnedByCurrentUser(t)) return;
        const info = getEndorsementDeadlineInfo(t);
        if (info && info.isOverdue) {
            out.push({ ticket: t, idx, info });
        }
    });
    return out;
}

function renderEndorsementOverdueBanner() {
    const banner = document.getElementById('endorsementOverdueBanner');
    const textEl = document.getElementById('endorsementOverdueBannerText');
    if (!isFollowupsTabEnabled()) {
        if (banner) banner.classList.add('hidden');
        return;
    }

    const readSet = getReadFollowupNotifKeysSet();
    const dismissedSet = getDismissedBannerKeys(DISMISSED_ENDORSE_BANNER_KEY);
    const unreadOverdueList = getOverdueEndorsedTicketsForCurrentUser().filter(({ ticket, info }) => {
        const k = getFollowupNotifKey('ENDORSE', ticket, info.deadlineISO);
        return !readSet.has(k) && !dismissedSet.has(k);
    });

    if (unreadOverdueList.length > 0) {
        unreadOverdueList.forEach(({ ticket, info }) => {
            const key = `${ticket.referralNo || ticket.rowIndex || ''}|${info.deadlineISO}`;
            if (key && !seenOverdueEndorseKeys.has(key)) {
                seenOverdueEndorseKeys.add(key);
                showToast(`🚨 Overdue Endorsement: #${ticket.referralNo || 'N/A'} passed ${info.deadlineDisplay} deadline (${info.daysOverdue}d overdue).`);
            }
        });
        if (banner && textEl) {
            const sampleRefs = unreadOverdueList.slice(0, 3).map(({ ticket, info }) => `#${ticket.referralNo || 'N/A'} (${info.daysOverdue}d)`).join(', ');
            textEl.textContent = `Endorsement Deadline Overdue: ${unreadOverdueList.length} pending endorsed ticket(s) passed the 20-working-day deadline (${sampleRefs}${unreadOverdueList.length > 3 ? ', ...' : ''}).`;
            banner.classList.remove('hidden');
        }
    } else if (banner) {
        banner.classList.add('hidden');
    }
}

function filterOverdueEndorsementsInTable() {
    switchMainTab('logs');
    const dateInput = document.getElementById('filterDate');
    if (dateInput) dateInput.value = '';
    const statusSel = document.getElementById('filterStatus');
    if (statusSel) {
        const pendOpt = Array.from(statusSel.options).find(o => o.value.trim().toLowerCase() === 'pending');
        statusSel.value = pendOpt ? pendOpt.value : '';
    }
    const scopeSel = document.getElementById('superadminViewScope');
    if (scopeSel && (isSuperAdmin() || isAdminTL())) {
        scopeSel.value = 'all';
    }
    renderTable();
}

function formatElapsedDuration(ms) {
    const mins = Math.max(1, Math.floor(ms / 60000));
    const days = Math.floor(mins / 1440);
    const hrs = Math.floor((mins % 1440) / 60);
    const remMins = mins % 60;
    if (days > 0) return `${days}d ${hrs}h overdue`;
    if (hrs > 0) return `${hrs}h ${remMins}m overdue`;
    return `${remMins}m overdue`;
}

function get24HourExpiredTicketsForCurrentUser(forceAllScope = null) {
    const isPrivileged = typeof isSuperAdmin === 'function' && isSuperAdmin();
    const useAll = forceAllScope !== null ? forceAllScope : isPrivileged;
    const now = Date.now();
    const out = [];
    (AppState.tickets || []).forEach((t, idx) => {
        if (!useAll && !isTicketOwnedByCurrentUser(t)) return;
        const dueMs = get24HourDueTimestamp(t);
        if (dueMs !== null && now >= dueMs) {
            out.push({
                ticket: t,
                idx,
                dueMs,
                overdueMs: now - dueMs,
                elapsedLabel: formatElapsedDuration(now - dueMs)
            });
        }
    });
    return out;
}

function getCombinedFollowupsList(scopeMode = null) {
    const isPrivileged = typeof isSuperAdmin === 'function' && isSuperAdmin();
    const useAll = isPrivileged && (scopeMode ? scopeMode === 'all' : true);
    const now = Date.now();
    const items = [];

    (AppState.tickets || []).forEach((t, idx) => {
        if (!t) return;
        const statusLower = String(t.status || '').trim().toLowerCase();
        if (statusLower === 'closed' || statusLower === 'resolved') return;
        if (!useAll && !isTicketOwnedByCurrentUser(t)) return;

        const due24Ms = get24HourDueTimestamp(t);
        const is24hExpired = due24Ms !== null && now >= due24Ms;
        const endorseInfo = getEndorsementDeadlineInfo(t);
        const isEndorseOverdue = !!(endorseInfo && endorseInfo.isOverdue);

        if (is24hExpired || isEndorseOverdue) {
            items.push({
                ticket: t,
                idx,
                is24hExpired,
                overdue24hMs: is24hExpired ? (now - due24Ms) : 0,
                elapsed24hLabel: is24hExpired ? formatElapsedDuration(now - due24Ms) : '',
                isEndorseOverdue,
                endorseInfo
            });
        }
    });

    items.sort((a, b) => {
        const aDays = a.isEndorseOverdue ? a.endorseInfo.daysOverdue : 0;
        const bDays = b.isEndorseOverdue ? b.endorseInfo.daysOverdue : 0;
        if (bDays !== aDays) return bDays - aDays;
        return b.overdue24hMs - a.overdue24hMs;
    });

    return items;
}

function updateFollowupsBadgeAndView() {
    const badge = document.getElementById('followupsTabBadge');
    const items = getCombinedFollowupsList();
    if (badge) {
        if (items.length > 0) {
            badge.textContent = String(items.length);
            badge.classList.remove('hidden');
        } else {
            badge.textContent = '0';
            badge.classList.add('hidden');
        }
    }
    const viewEl = document.getElementById('viewFollowups');
    if (viewEl && viewEl.style.display !== 'none') {
        renderFollowupsView();
    }
}

function renderFollowupsView() {
    const scopeSel = document.getElementById('followupsScopeSelect');
    const isPrivileged = typeof isSuperAdmin === 'function' && isSuperAdmin();
    if (scopeSel) {
        if (!isPrivileged) {
            scopeSel.value = 'my';
            scopeSel.disabled = true;
            scopeSel.style.display = 'none';
        } else {
            scopeSel.disabled = false;
            scopeSel.style.display = '';
        }
    }
    const scopeVal = scopeSel ? scopeSel.value : (isPrivileged ? 'all' : 'my');
    const typeFilter = document.getElementById('followupsFilterType')?.value || 'all';

    const allItems = getCombinedFollowupsList(scopeVal);
    const total24h = allItems.filter(x => x.is24hExpired).length;
    const totalEndorse = allItems.filter(x => x.isEndorseOverdue).length;

    if (document.getElementById('fuTotalCount')) document.getElementById('fuTotalCount').textContent = String(allItems.length);
    if (document.getElementById('fu24hCount')) document.getElementById('fu24hCount').textContent = String(total24h);
    if (document.getElementById('fuOverdueCount')) document.getElementById('fuOverdueCount').textContent = String(totalEndorse);

    const filtered = allItems.filter(x => {
        if (typeFilter === '24h') return x.is24hExpired;
        if (typeFilter === 'endorse') return x.isEndorseOverdue;
        return true;
    });

    const tbody = document.getElementById('followupsTableBody');
    if (!tbody) return;
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" class="text-center py-8 text-slate-400 text-xs">No pending tickets requiring follow-up right now.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map((item, rowNum) => {
        const t = item.ticket;
        const reasonBadges = [];
        const dueDetails = [];
        if (item.is24hExpired) {
            reasonBadges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-950/90 text-amber-300 border border-amber-500/60">⏰ 24H EXPIRED</span>`);
            dueDetails.push(`24H: ${escapeHtml(item.elapsed24hLabel)}`);
        }
        if (item.isEndorseOverdue) {
            reasonBadges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-200 border border-rose-500/70">🚨 PAST DUE (${item.endorseInfo.daysOverdue}d)</span>`);
            dueDetails.push(`Due: ${escapeHtml(item.endorseInfo.deadlineDisplay)}`);
        }
        const canEdit = canMutateTicket(t);
        const editBtn = canEdit
            ? `<button type="button" onclick="openEditModal(${item.idx})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-[10px] font-bold cursor-pointer" title="Update Ticket">✏️</button>`
            : '';

        return `
            <tr style="background-color: rgba(220, 38, 38, 0.14);">
                <td class="text-center font-mono text-slate-400">${rowNum + 1}</td>
                <td class="text-center whitespace-nowrap">
                    <div class="inline-flex items-center gap-1">
                        <button type="button" onclick="openViewTicketModal(${item.idx})" class="px-2 py-1 bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-700/60 rounded text-[10px] font-bold cursor-pointer" title="View Ticket">👁️</button>
                        ${editBtn}
                    </div>
                </td>
                <td><div class="flex flex-wrap gap-1">${reasonBadges.join('')}</div></td>
                <td class="font-bold text-slate-200 whitespace-nowrap">${escapeHtml(t.adminNo || '')}</td>
                <td><span class="chip-pill">${escapeHtml(t.platform || '')}</span></td>
                <td class="font-mono font-bold text-amber-400 whitespace-nowrap">${escapeHtml(t.referralNo || '')}</td>
                <td class="font-mono text-slate-300 whitespace-nowrap">${escapeHtml(formatCleanDate(t.dateReceived))}</td>
                <td class="font-semibold text-slate-100">${escapeHtml(t.complainantName || '')}</td>
                <td class="text-[11px] text-sky-400 font-semibold">${escapeHtml(t.actionTaken || '')}</td>
                <td class="text-[11px] font-mono text-rose-300 whitespace-nowrap">${dueDetails.join(' • ')}</td>
                <td class="text-center"><span class="badge-pending">${escapeHtml(t.status || 'Pending')}</span></td>
            </tr>
        `;
    }).join('');
}

function getFilteredFollowupsForExport() {
    const scopeSel = document.getElementById('followupsScopeSelect');
    const isPrivileged = typeof isSuperAdmin === 'function' && isSuperAdmin();
    const scopeVal = scopeSel ? scopeSel.value : (isPrivileged ? 'all' : 'my');
    const typeFilter = document.getElementById('followupsFilterType')?.value || 'all';
    const allItems = getCombinedFollowupsList(scopeVal);
    return allItems.filter(x => {
        if (typeFilter === '24h') return x.is24hExpired;
        if (typeFilter === 'endorse') return x.isEndorseOverdue;
        return true;
    });
}

function copyFollowupsTicketNumbers() {
    const filtered = getFilteredFollowupsForExport();
    if (!filtered.length) {
        showToast("No follow-up ticket numbers to copy.");
        return;
    }
    const refs = filtered.map(x => String(x.ticket.referralNo || 'N/A').trim()).filter(Boolean);
    const text = refs.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToast(`Copied ${refs.length} follow-up ticket number(s) to clipboard!`);
        }).catch(() => {
            showSystemAlert("Follow-up Ticket Numbers", text, "📋");
        });
    } else {
        showSystemAlert("Follow-up Ticket Numbers", text, "📋");
    }
}

function exportFollowupsCSV() {
    const filtered = getFilteredFollowupsForExport();
    if (!filtered.length) {
        showToast("No follow-up tickets to export.");
        return;
    }
    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['No.', 'Ticket No.', 'Follow-Up Reason', 'Due / Elapsed', 'Admin No.', 'Platform', 'Date Received', 'Complainant', 'Action Taken', 'Status'];
    const rows = filtered.map((item, i) => {
        const t = item.ticket;
        const reasons = [];
        const dueParts = [];
        if (item.is24hExpired) {
            reasons.push('24H EXPIRED');
            dueParts.push('24H: ' + item.elapsed24hLabel);
        }
        if (item.isEndorseOverdue) {
            reasons.push(`PAST DUE (${item.endorseInfo.daysOverdue}d)`);
            dueParts.push('Due: ' + item.endorseInfo.deadlineDisplay);
        }
        return [
            i + 1,
            t.referralNo || '',
            reasons.join(' + '),
            dueParts.join(' | '),
            t.adminNo || '',
            t.platform || '',
            formatCleanDate(t.dateReceived || ''),
            t.complainantName || '',
            t.actionTaken || '',
            t.status || 'Pending'
        ].map(csvEscape).join(',');
    });
    const csvContent = '\uFEFF' + [header.map(csvEscape).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `For_Follow_Ups_${getTodayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} follow-up ticket(s) to CSV.`);
}


function openViewTicketModal(idx) {
    const t = AppState.tickets[idx];
    if (!t) return;
    const modal = document.getElementById('viewTicketModal');
    if (!modal) return;

    const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
    const statusBadgeClass = isClosed ? 'badge-closed' : 'badge-pending';

    document.getElementById('viewTicketRefTitle').textContent = t.referralNo || 'Ticket Details';
    document.getElementById('viewTicketStatusBadge').className = statusBadgeClass;
    document.getElementById('viewTicketStatusBadge').textContent = t.status || 'Closed';

    document.getElementById('vtAdminNo').textContent = t.adminNo || '—';
    document.getElementById('vtPlatform').textContent = t.platform || '—';
    document.getElementById('vtReferralNo').textContent = t.referralNo || '—';
    document.getElementById('vtDateReceived').textContent = formatCleanDate(t.dateReceived) || '—';
    document.getElementById('vtCategoryGroup').textContent = getGroupForCategory(t.category) || '—';
    document.getElementById('vtCategory').textContent = t.category || '—';
    document.getElementById('vtTicketType').textContent = t.ticketType || '—';
    const vtIqEl = document.getElementById('vtInquiryComplaint');
    if (vtIqEl) vtIqEl.textContent = t.inquiryComplaint || '—';
    document.getElementById('vtComplainant').textContent = t.complainantName || '—';
    document.getElementById('vtActionTaken').textContent = t.actionTaken || '—';
    document.getElementById('vtTicketDetails').textContent = t.ticketDetails || '—';
    document.getElementById('vtResponseDetails').textContent = t.responseDetails || '—';
    document.getElementById('vtRemarks').textContent = t.remarks || '—';

    const editBtn = document.getElementById('btnViewModalEdit');
    const endorseBtn = document.getElementById('btnViewModalEndorse');
    const canEditThis = canMutateTicket(t);
    const canEndorseThis = canEndorseTicket(t);
    if (editBtn) {
        editBtn.style.display = canEditThis ? 'inline-flex' : 'none';
        editBtn.onclick = () => { closeViewTicketModal(); openEditModal(idx); };
    }
    if (endorseBtn) {
        endorseBtn.style.display = canEndorseThis ? 'inline-flex' : 'none';
        endorseBtn.onclick = () => { closeViewTicketModal(); openEndorseModal(idx); };
    }

    modal.style.display = 'flex';
    const bodyEl = document.getElementById('viewTicketModalBody');
    if (bodyEl) bodyEl.scrollTop = 0;
    ['vtTicketDetails', 'vtResponseDetails', 'vtRemarks'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.scrollTop = 0;
    });
}

function closeViewTicketModal() {
    const modal = document.getElementById('viewTicketModal');
    if (modal) modal.style.display = 'none';
}

let logsCurrentPage = 1;
let logsPageSize = 100;
let logsTotalPages = 1;
let lastLogsFilterSig = '';

function goToLogsPage(pageNum) {
    const p = Math.max(1, Math.min(logsTotalPages || 1, parseInt(pageNum, 10) || 1));
    if (p === logsCurrentPage) return;
    logsCurrentPage = p;
    renderTable();
    const tableScroll = document.querySelector('#viewLogs .overflow-auto');
    if (tableScroll) tableScroll.scrollTop = 0;
}

function changeLogsPageSize(val) {
    logsPageSize = (val === 'all') ? 0 : (parseInt(val, 10) || 100);
    logsCurrentPage = 1;
    renderTable();
}

function updateLogsPaginationUI(totalFiltered, startIdx, endIdx) {
    const infoEl = document.getElementById('logsPageInfo');
    const indEl = document.getElementById('logsPageIndicator');
    const firstBtn = document.getElementById('btnLogsFirstPage');
    const prevBtn = document.getElementById('btnLogsPrevPage');
    const nextBtn = document.getElementById('btnLogsNextPage');
    const lastBtn = document.getElementById('btnLogsLastPage');
    if (infoEl) {
        infoEl.textContent = totalFiltered === 0
            ? 'Showing 0 of 0 tickets'
            : `Showing ${startIdx + 1}–${endIdx} of ${totalFiltered.toLocaleString()} tickets`;
    }
    if (indEl) indEl.textContent = `Page ${logsCurrentPage} / ${logsTotalPages}`;
    if (firstBtn) firstBtn.disabled = logsCurrentPage <= 1;
    if (prevBtn) prevBtn.disabled = logsCurrentPage <= 1;
    if (nextBtn) nextBtn.disabled = logsCurrentPage >= logsTotalPages;
    if (lastBtn) lastBtn.disabled = logsCurrentPage >= logsTotalPages;
}

function parseTicketSortKey(t) {
    const cleanDate = formatCleanDate(t?.dateReceived || '');
    let dateTs = Number.MAX_SAFE_INTEGER;
    const dm = cleanDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (dm) {
        dateTs = Date.UTC(parseInt(dm[3], 10), parseInt(dm[1], 10) - 1, parseInt(dm[2], 10));
    }

    const ref = String(t?.referralNo || '').trim().toUpperCase();
    const parts = ref ? ref.split('-').map(p => p.trim()) : [];
    const seqMatch = parts.length >= 4 ? parts[parts.length - 1].match(/^(\d+)$/) : null;
    const dateDigitsMatch = parts.length >= 4 ? /^\d{8}$/.test(parts[1].replace(/\D/g, '')) : false;

    const rawAdmin = String(t?.adminNo || '').trim().toUpperCase();
    const adminMatch = rawAdmin.match(/\d+/);
    const adminNum = adminMatch ? parseInt(adminMatch[0], 10) : Number.MAX_SAFE_INTEGER;
    const adminStr = rawAdmin || 'ZZZ';

    const rowIdxNum = parseInt(t?.rowIndex, 10);
    const rowOrder = !isNaN(rowIdxNum) ? rowIdxNum : (typeof t?._origIndex === 'number' ? t._origIndex + 1000000 : Number.MAX_SAFE_INTEGER);

    if (seqMatch && dateDigitsMatch) {
        const prefix = parts[0] || '';
        const refAdminMatch = parts[2].match(/\d+/);
        const refAdminNum = refAdminMatch ? parseInt(refAdminMatch[0], 10) : adminNum;
        return {
            dateTs,
            adminNum: refAdminNum,
            adminStr: parts[2] || adminStr,
            hasAutoSeq: 0,
            prefix,
            seqNum: parseInt(seqMatch[1], 10),
            rowOrder
        };
    }

    return {
        dateTs,
        adminNum,
        adminStr,
        hasAutoSeq: 1,
        prefix: '',
        seqNum: Number.MAX_SAFE_INTEGER,
        rowOrder
    };
}

function compareTicketsSequentially(a, b) {
    const ka = parseTicketSortKey(a);
    const kb = parseTicketSortKey(b);
    if (ka.dateTs !== kb.dateTs) return ka.dateTs - kb.dateTs;
    if (ka.adminNum !== kb.adminNum) return ka.adminNum - kb.adminNum;
    if (ka.adminStr !== kb.adminStr) return ka.adminStr.localeCompare(kb.adminStr);
    if (ka.hasAutoSeq !== kb.hasAutoSeq) return ka.hasAutoSeq - kb.hasAutoSeq;
    if (ka.prefix !== kb.prefix) return ka.prefix.localeCompare(kb.prefix);
    if (ka.seqNum !== kb.seqNum) return ka.seqNum - kb.seqNum;
    return ka.rowOrder - kb.rowOrder;
}

function renderTable() {
    renderPendingEditApprovalsPanel();
    const tbody = document.getElementById('ticketTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    const dataTableEl = document.querySelector('#viewLogs .data-table');
    if (dataTableEl) {
        dataTableEl.classList.toggle('dense-rows', !!AppState.settings?.preferences?.denseTableMode);
    }

    const q = (document.getElementById('searchInput')?.value || '').toLowerCase();
    const platFilter = document.getElementById('filterPlatform')?.value || '';
    const statFilter = document.getElementById('filterStatus')?.value || '';
    const actionFilter = document.getElementById('filterActionTaken')?.value || '';
    const catFilter = document.getElementById('filterCategory')?.value || '';
    const dateFilter = document.getElementById('filterDate')?.value || '';
    const scopeFilter = document.getElementById('superadminViewScope')?.value || 'all';

    let myAdminDigits = '';
    if (scopeFilter === 'my') {
        const rawAdmin = String(currentUser.adminNo || deriveOperatorAdminNo(currentUser) || currentUser.username || '').trim().toLowerCase();
        const digits = rawAdmin.replace(/\D/g, '');
        myAdminDigits = digits || rawAdmin;
    }

    const delAllBtn = document.getElementById('btnDeleteAllDateLogs');
    if (delAllBtn) {
        delAllBtn.classList.toggle('hidden', !(typeof isSuperAdmin === 'function' && isSuperAdmin() && !!dateFilter));
    }

    const hasActiveSearchQuery = !!(q && q.trim().length > 0);
    let filtered = AppState.tickets.filter((t, idx) => {
        t._origIndex = idx;
        if (hasActiveSearchQuery) {
            const qTrim = q.replace(/\s+/g, ' ').trim();
            const searchMatch =
                (t.referralNo && String(t.referralNo).replace(/\s+/g, ' ').toLowerCase().includes(qTrim)) ||
                (t.platform && String(t.platform).toLowerCase().includes(qTrim)) ||
                (t.actionTaken && String(t.actionTaken).toLowerCase().includes(qTrim)) ||
                (t.status && String(t.status).toLowerCase().includes(qTrim)) ||
                (t.ticketType && String(t.ticketType).toLowerCase().includes(qTrim)) ||
                (t.inquiryComplaint && String(t.inquiryComplaint).toLowerCase().includes(qTrim)) ||
                (t.dateReceived && String(t.dateReceived).toLowerCase().includes(qTrim)) ||
                (t.complainantName && String(t.complainantName).toLowerCase().includes(qTrim)) ||
                (t.ticketDetails && String(t.ticketDetails).toLowerCase().includes(qTrim)) ||
                (t.responseDetails && String(t.responseDetails).toLowerCase().includes(qTrim)) ||
                (t.remarks && String(t.remarks).toLowerCase().includes(qTrim)) ||
                (t.category && String(t.category).toLowerCase().includes(qTrim)) ||
                (t.adminNo && String(t.adminNo).toLowerCase().includes(qTrim)) ||
                (t.extraData && Object.values(t.extraData).some(val => String(val).toLowerCase().includes(qTrim)));
            if (!searchMatch) return false;
        }
        if (!hasActiveSearchQuery && scopeFilter === 'my') {
            if (!isTicketOwnedByCurrentUser(t)) return false;
        }
        if (platFilter && String(t.platform || '').replace(/\s+/g, ' ').trim().toLowerCase() !== platFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (statFilter && String(t.status || '').replace(/\s+/g, ' ').trim().toLowerCase() !== statFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (actionFilter && String(t.actionTaken || '').replace(/\s+/g, ' ').trim().toLowerCase() !== actionFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (catFilter && String(t.category || '').replace(/\s+/g, ' ').trim().toLowerCase() !== catFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (!hasActiveSearchQuery && dateFilter) {
            const filterMDY = isoToMMDDYYYY(dateFilter);
            const cleanTD = formatCleanDate(t.dateReceived);
            if (cleanTD !== filterMDY && mmddyyyyToISO(cleanTD) !== dateFilter) return false;
        }
        return true;
    });

    filtered.sort(compareTicketsSequentially);

    const filterSig = [q, platFilter, statFilter, actionFilter, catFilter, dateFilter, scopeFilter].join('|');
    if (filterSig !== lastLogsFilterSig) {
        logsCurrentPage = 1;
        lastLogsFilterSig = filterSig;
    }

    updateKPIs();
    if (filtered.length === 0) {
        logsTotalPages = 1;
        logsCurrentPage = 1;
        updateLogsPaginationUI(0, 0, 0);
        tbody.innerHTML = `<tr><td colspan="15" class="text-center py-8 text-slate-400 text-xs">No ticket logs found matching your filters. Click <strong>+ New Log</strong> above to add one!</td></tr>`;
        return;
    }

    const effectivePageSize = logsPageSize > 0 ? logsPageSize : filtered.length;
    logsTotalPages = Math.max(1, Math.ceil(filtered.length / effectivePageSize));
    if (logsCurrentPage > logsTotalPages) logsCurrentPage = logsTotalPages;
    const pageStart = (logsCurrentPage - 1) * effectivePageSize;
    const pageEnd = Math.min(filtered.length, pageStart + effectivePageSize);
    const pagedRows = filtered.slice(pageStart, pageEnd);
    updateLogsPaginationUI(filtered.length, pageStart, pageEnd);

    const userColorMap = {};
    AppState.users.forEach(u => {
        if (u.username && u.logColor && u.logColor !== 'Default') {
            userColorMap[u.username.toLowerCase()] = u.logColor;
        }
    });
    if (currentUser.username && currentUser.logColor && currentUser.logColor !== 'Default') {
        userColorMap[currentUser.username.toLowerCase()] = currentUser.logColor;
    }

    const rowsHtmlParts = [];
    pagedRows.forEach((t, idx) => {
        const isClosed = t.status && t.status.toLowerCase() === 'closed';
        const badgeClass = isClosed ? 'badge-closed' : 'badge-pending';
        const statusText = t.status || 'Closed';

        const adminClean = (t.adminNo || '').trim().toLowerCase();
        const adminNumMatch = adminClean.match(/\d+/);
        let rowColor = null;
        if (userColorMap[adminClean]) rowColor = userColorMap[adminClean];
        else if (adminNumMatch && userColorMap['admin' + adminNumMatch[0]]) rowColor = userColorMap['admin' + adminNumMatch[0]];
        else if (currentUser.logColor && currentUser.logColor !== 'Default') {
            if (isTicketOwnedByCurrentUser(t)) rowColor = currentUser.logColor;
        }

        const isPendingRow = !isClosed;
        let trClassAttr = '';
        let trStyleAttr = '';
        if (isPendingRow) {
            trClassAttr = ' class="row-status-pending"';
            trStyleAttr = ' style="background-color: rgba(220, 38, 38, 0.22); border-left: 4px solid #ef4444;"';
        } else if (rowColor && rowColor !== 'Default') {
            trStyleAttr = ` style="background-color: ${escapeHtml(rowColor)}42; border-left: 4px solid ${escapeHtml(rowColor)};"`;
        }

        const is24hActive = !isClosed && !!(t.is24Hours || (t.extraData && t.extraData.is24Hours));
        const dueMs = get24HourDueTimestamp(t);
        const is24hOverdue = is24hActive && dueMs && Date.now() >= dueMs;
        const hasPendingApproval = hasPendingEditForTicket(t);
        const approvalBadgeHtml = hasPendingApproval
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[10px] font-bold bg-amber-950/90 text-amber-300 border border-amber-500/60">⏳ FOR APPROVAL</span>`
            : '';
        const endorseInfo = getEndorsementDeadlineInfo(t);
        const endorseOverdueBadgeHtml = (endorseInfo && endorseInfo.isOverdue)
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[10px] font-bold bg-rose-950 text-rose-200 border border-rose-500/70" title="Past endorsement deadline: ${escapeHtml(endorseInfo.deadlineDisplay)}">🚨 OVERDUE (${endorseInfo.daysOverdue}d)</span>`
            : '';
        const timerBadgeHtml = (is24hActive
            ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[10px] font-bold ${is24hOverdue ? 'bg-rose-950 text-rose-300 border border-rose-600/70' : 'bg-amber-950/90 text-amber-300 border border-amber-600/60'}">${is24hOverdue ? '⏰ 24H DUE' : '⏱️ 24H TIMER'}</span>`
            : '') + endorseOverdueBadgeHtml + approvalBadgeHtml;

        const canEditThisRow = canMutateTicket(t);
        const canDeleteThisRow = canDeleteTicket(t);
        const canEndorseThisRow = canEndorseTicket(t);

        const viewBtnHtml = `<button type="button" onclick="openViewTicketModal(${t._origIndex})" class="px-2 py-1 bg-sky-950/80 hover:bg-sky-900 text-sky-300 border border-sky-700/60 rounded text-[10px] font-bold cursor-pointer" title="View Ticket">👁️</button>`;

        const editBtnHtml = canEditThisRow
            ? `<button type="button" onclick="openEditModal(${t._origIndex})" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded text-[10px] font-bold cursor-pointer" title="Edit">✏️</button>`
            : `<button type="button" disabled class="px-2 py-1 bg-slate-900/50 text-slate-600 border border-slate-800/60 rounded text-[10px] font-bold cursor-not-allowed opacity-45" title="Own logs or Super Admin / AdminTL only">✏️</button>`;

        const deleteBtnHtml = canDeleteThisRow
            ? `<button type="button" onclick="deleteTicket(${t._origIndex})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded text-[10px] font-bold cursor-pointer" title="Delete">🗑️</button>`
            : `<button type="button" disabled class="px-2 py-1 bg-slate-900/50 text-slate-600 border border-slate-800/60 rounded text-[10px] font-bold cursor-not-allowed opacity-45" title="Super Admin or AdminTL only">🗑️</button>`;

        const endorseBtnHtml = canEndorseThisRow
            ? `<button type="button" onclick="openEndorseModal(${t._origIndex})" class="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-[10px] font-bold cursor-pointer" title="Endorse">📄</button>`
            : `<button type="button" disabled class="px-2 py-1 bg-slate-900/50 text-slate-600 border border-slate-800/60 rounded text-[10px] font-bold cursor-not-allowed opacity-45" title="Own logs or Super Admin / AdminTL only">📄</button>`;

        const rowCellsHtml = `
            <td class="text-slate-400 font-mono text-[11px] text-center">${idx + 1}</td>
            <td class="text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                    ${viewBtnHtml}
                    ${editBtnHtml}
                    ${deleteBtnHtml}
                    ${endorseBtnHtml}
                </div>
            </td>
            <td class="font-bold text-slate-200 whitespace-nowrap">${escapeHtml(t.adminNo)}</td>
            <td><span class="chip-pill">${escapeHtml(t.platform)}</span></td>
            <td class="font-mono font-bold text-amber-400 whitespace-nowrap">${escapeHtml(t.referralNo)}</td>
            <td class="font-mono text-slate-300 whitespace-nowrap">${escapeHtml(formatCleanDate(t.dateReceived))}</td>
            <td class="font-semibold text-white" title="${escapeHtml(t.category)}"><div class="cell-clamp-2">${escapeHtml(t.category)}</div></td>
            <td class="text-slate-300 text-[11px]" title="${escapeHtml(t.ticketType)}"><div class="cell-clamp-2">${escapeHtml(t.ticketType)}</div></td>
            <td class="text-slate-300 text-[11px] whitespace-nowrap" title="${escapeHtml(t.inquiryComplaint || '')}"><span class="${String(t.inquiryComplaint || '').toLowerCase() === 'complaint' ? 'px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 font-semibold' : (String(t.inquiryComplaint || '').toLowerCase() === 'inquiry' ? 'px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 font-semibold' : 'text-slate-500')}">${escapeHtml(t.inquiryComplaint || '—')}</span></td>
            <td class="font-semibold text-slate-100" title="${escapeHtml(t.complainantName)}"><div class="cell-clamp-2">${escapeHtml(t.complainantName)}</div></td>
            <td class="text-slate-300 text-[11px]" title="${escapeHtml(t.ticketDetails)}"><div class="cell-clamp-2">${escapeHtml(t.ticketDetails)}</div></td>
            <td class="text-slate-300 text-[11px]" title="${escapeHtml(t.responseDetails)}"><div class="cell-clamp-2">${escapeHtml(t.responseDetails)}</div></td>
            <td class="text-[11px] text-sky-400 font-semibold" title="${escapeHtml(t.actionTaken)}"><div class="cell-clamp-2">${escapeHtml(t.actionTaken)}</div></td>
            <td class="text-center whitespace-nowrap">
                <div class="flex flex-col items-center">
                    <span class="${badgeClass}">${escapeHtml(statusText)}</span>
                    ${timerBadgeHtml}
                </div>
            </td>
            <td class="text-[11px] text-slate-400 italic" title="${escapeHtml(t.remarks)}"><div class="cell-clamp-2">${escapeHtml(t.remarks)}</div></td>
        `;

        rowsHtmlParts.push(`<tr${trClassAttr}${trStyleAttr}>${rowCellsHtml}</tr>`);
    });
    tbody.innerHTML = rowsHtmlParts.join('');
}

const KPI_STATS_HIDDEN_KEY = "LTO_CPAO_HIDE_KPIS_2026";

function applyKpiStatsVisibility() {
    const grid = document.getElementById('kpiStatsGrid');
    const hiddenBar = document.getElementById('kpiStatsHiddenBar');
    const icon = document.getElementById('kpiEyeIcon');
    if (!grid) return;
    const isHidden = localStorage.getItem(KPI_STATS_HIDDEN_KEY) === '1';
    grid.classList.toggle('hidden', isHidden);
    if (hiddenBar) hiddenBar.classList.toggle('hidden', !isHidden);
    if (icon) icon.textContent = isHidden ? '🙈' : '👁️';
}

function toggleKpiStatsVisibility() {
    const nextHidden = localStorage.getItem(KPI_STATS_HIDDEN_KEY) !== '1';
    localStorage.setItem(KPI_STATS_HIDDEN_KEY, nextHidden ? '1' : '0');
    applyKpiStatsVisibility();
}

function getScopedTicketsForStats() {
    const allTickets = Array.isArray(AppState.tickets) ? AppState.tickets : [];
    const q = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
    const platFilter = document.getElementById('filterPlatform')?.value || '';
    const statFilter = document.getElementById('filterStatus')?.value || '';
    const actionFilter = document.getElementById('filterActionTaken')?.value || '';
    const catFilter = document.getElementById('filterCategory')?.value || '';
    const dateFilter = document.getElementById('filterDate')?.value || '';
    const scopeFilter = document.getElementById('superadminViewScope')?.value || 'my';

    let myAdminKey = '';
    if (scopeFilter === 'my') {
        const rawAdmin = String(currentUser.adminNo || deriveOperatorAdminNo(currentUser) || currentUser.username || '').trim().toLowerCase();
        const digits = rawAdmin.replace(/\D/g, '');
        myAdminKey = digits || rawAdmin;
    }

    return allTickets.filter(t => {
        if (q) {
            const qNorm = q.replace(/\s+/g, ' ').trim();
            const searchMatch =
                (t.referralNo && String(t.referralNo).replace(/\s+/g, ' ').toLowerCase().includes(qNorm)) ||
                (t.platform && String(t.platform).toLowerCase().includes(qNorm)) ||
                (t.actionTaken && String(t.actionTaken).toLowerCase().includes(qNorm)) ||
                (t.status && String(t.status).toLowerCase().includes(qNorm)) ||
                (t.ticketType && String(t.ticketType).toLowerCase().includes(qNorm)) ||
                (t.inquiryComplaint && String(t.inquiryComplaint).toLowerCase().includes(qNorm)) ||
                (t.dateReceived && String(t.dateReceived).toLowerCase().includes(qNorm)) ||
                (t.complainantName && String(t.complainantName).toLowerCase().includes(qNorm)) ||
                (t.ticketDetails && String(t.ticketDetails).toLowerCase().includes(qNorm)) ||
                (t.responseDetails && String(t.responseDetails).toLowerCase().includes(qNorm)) ||
                (t.remarks && String(t.remarks).toLowerCase().includes(qNorm)) ||
                (t.category && String(t.category).toLowerCase().includes(qNorm)) ||
                (t.adminNo && String(t.adminNo).toLowerCase().includes(qNorm)) ||
                (t.extraData && Object.values(t.extraData).some(val => String(val).toLowerCase().includes(qNorm)));
            if (!searchMatch) return false;
        }
        if (!q && scopeFilter === 'my') {
            const tAdminRaw = String(t.adminNo || '').trim().toLowerCase();
            const tDigits = tAdminRaw.replace(/\D/g, '');
            const matchesAdmin = myAdminKey
                ? (tDigits === myAdminKey || tAdminRaw.includes(myAdminKey) || isTicketOwnedByCurrentUser(t))
                : isTicketOwnedByCurrentUser(t);
            if (!matchesAdmin) return false;
        }
        if (platFilter && String(t.platform || '').replace(/\s+/g, ' ').trim().toLowerCase() !== platFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (statFilter && String(t.status || '').replace(/\s+/g, ' ').trim().toLowerCase() !== statFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (actionFilter && String(t.actionTaken || '').replace(/\s+/g, ' ').trim().toLowerCase() !== actionFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (catFilter && String(t.category || '').replace(/\s+/g, ' ').trim().toLowerCase() !== catFilter.replace(/\s+/g, ' ').trim().toLowerCase()) return false;
        if (!q && dateFilter) {
            const filterMDY = isoToMMDDYYYY(dateFilter);
            const cleanTD = formatCleanDate(t.dateReceived);
            if (cleanTD !== filterMDY && mmddyyyyToISO(cleanTD) !== dateFilter) return false;
        }
        return true;
    });
}

async function deleteAllLogsForSelectedDate() {
    if (!isSuperAdmin()) {
        showSystemAlert("Access Restricted", "Only Super Admin can bulk-delete logs for a specific date.", "🔒");
        return;
    }
    const dateFilter = document.getElementById('filterDate')?.value || '';
    if (!dateFilter) {
        showSystemAlert("Date Required", "Please select a specific date first before using Delete All (Date).", "📅");
        return;
    }
    const filterMDY = isoToMMDDYYYY(dateFilter);
    const matchingIndices = [];
    (AppState.tickets || []).forEach((t, idx) => {
        const cleanTD = formatCleanDate(t.dateReceived);
        if (cleanTD === filterMDY || mmddyyyyToISO(cleanTD) === dateFilter) {
            matchingIndices.push(idx);
        }
    });

    if (matchingIndices.length === 0) {
        showSystemAlert("No Logs Found", `No ticket logs found for ${filterMDY || dateFilter}.`, "ℹ️");
        return;
    }

    showSystemPrompt(
        "Super Admin Password Required",
        `Enter your Super Admin password to delete ALL ${matchingIndices.length} ticket log(s) for ${filterMDY || dateFilter}:`,
        async (enteredPass) => {
            if (enteredPass === null) return;
            if (!String(enteredPass || '').trim()) {
                showSystemAlert("Authentication Failed", "Password is required. Bulk delete cancelled.", "🔒");
                return;
            }
            try {
                const vResp = await fetchWithTimeout(getActiveSettingsAppsScriptUrl(), {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "verifyCurrentPassword",
                        sheet: "Users",
                        password: enteredPass
                    })
                }, 15000);
                const vData = vResp.ok ? await vResp.json() : null;
                if (!vData || !vData.ok) {
                    showSystemAlert("Authentication Failed", (vData && vData.error) || "Incorrect Super Admin password. Bulk delete cancelled.", "🔒");
                    return;
                }
            } catch (vErr) {
                showSystemAlert("Connection Error", "Could not verify password with server. Bulk delete cancelled.", "⚠️");
                return;
            }
            showSystemConfirm(
                "Delete All Logs for Date",
                `Are you sure you want to delete ALL ${matchingIndices.length} ticket log(s) for ${filterMDY || dateFilter}? This action cannot be undone.`,
                async () => {
            matchingIndices.sort((a, b) => b - a);
            const deletedItems = [];
            for (const idx of matchingIndices) {
                const removed = AppState.tickets[idx];
                if (removed) {
                    const resolvedSheet = (removed._sheetName && String(removed._sheetName).trim())
                        ? String(removed._sheetName).trim()
                        : (isAutoMonthlyTabsEnabled() && removed.dateReceived ? getMonthlyTabNameFromDate(removed.dateReceived) : getActiveLogsWorksheetName());
                    const itemObj = {
                        sheet: resolvedSheet,
                        rowIndex: removed.rowIndex || (idx + 2),
                        row: removed.rowIndex || (idx + 2),
                        referralNo: removed.referralNo || "",
                        ticketNo: removed.referralNo || "",
                        dateReceived: removed.dateReceived || "",
                        complainantName: removed.complainantName || "",
                        adminNo: removed.adminNo || "",
                        clientKey: `${String(removed.referralNo || '').trim().toLowerCase()}|${String(removed.dateReceived || '').trim()}|${String(removed.complainantName || '').trim().toLowerCase()}`
                    };
                    deletedItems.push(itemObj);
                    removePendingTicketSync(itemObj.clientKey);
                    markTicketRecentlyDeleted(removed);
                    cloudTicketMutationSeq++;
                    AppState.tickets.splice(idx, 1);
                }
            }
            saveStorage();
            renderTable();
            updateKPIs();
            render24HourReminderBanner();
            renderEndorsementOverdueBanner();
            updateFollowupsBadgeAndView();

            let anyFailed = false;
            activeCloudWriteCount++;
            lastCloudWriteAt = Date.now();
            try {
                const response = await fetchWithRetry(getActiveSettingsAppsScriptUrl(), {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        action: "batchDeleteLogs",
                        sheet: getActiveLogsWorksheetName(),
                        autoMonthlyTabs: isAutoMonthlyTabsEnabled(),
                        items: deletedItems
                    })
                }, 1);
                const rawText = await response.text();
                let resData = {};
                try { resData = rawText ? JSON.parse(rawText) : {}; } catch (e) { resData = {}; }
                if (!resData || !resData.success) {
                    anyFailed = true;
                }
            } catch (e) {
                anyFailed = true;
                deletedItems.forEach(item => enqueuePendingDeleteSync(item));
            } finally {
                lastCloudWriteAt = Date.now();
                cloudTicketMutationSeq++;
                activeCloudWriteCount = Math.max(0, activeCloudWriteCount - 1);
            }
            updateSyncStatusBadge(anyFailed ? "error" : (loadPendingSyncQueue().length > 0 ? "queued" : "synced"));
            showToast(anyFailed ? "Some logs removed locally; cloud delete had errors." : `Deleted ${deletedItems.length} log(s) for ${filterMDY || dateFilter}.`);
        }
            );
        },
        "🔐",
        "Enter Super Admin password"
    );
}

function updateKPIs() {
    const scoped = getScopedTicketsForStats();
    let total = scoped.length;
    let closed = scoped.filter(t => t.status && t.status.toLowerCase() === 'closed').length;
    let pending = total - closed;
    let rate = total > 0 ? ((closed / total) * 100).toFixed(1) : "0.0";

    if(document.getElementById('kpiTotal')) document.getElementById('kpiTotal').textContent = total;
    if(document.getElementById('kpiClosed')) document.getElementById('kpiClosed').textContent = closed;
    if(document.getElementById('kpiPending')) document.getElementById('kpiPending').textContent = pending;
    if(document.getElementById('kpiRate')) document.getElementById('kpiRate').textContent = rate + '%';
}

const RESPONDER_SNIPPETS_KEY = 'LTO_CPAO_SNIPPETS_2026';

function loadResponderSnippetsStorage() {
    let localSnippets = null;
    try {
        const raw = localStorage.getItem(RESPONDER_SNIPPETS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) localSnippets = parsed;
        }
    } catch (e) {}
    const cloudSnippets = (AppState.settings && Array.isArray(AppState.settings.responderSnippets))
        ? AppState.settings.responderSnippets
        : null;
    if (cloudSnippets && cloudSnippets.length > 0 && (!localSnippets || localSnippets.length === 0)) {
        AppState.templates = cloudSnippets.map(s => ({ ...s }));
        try { localStorage.setItem(RESPONDER_SNIPPETS_KEY, JSON.stringify(AppState.templates)); } catch (e) {}
    } else if (localSnippets) {
        AppState.templates = localSnippets;
    } else if (cloudSnippets) {
        AppState.templates = cloudSnippets.map(s => ({ ...s }));
    }
}

function saveResponderSnippetsStorage(syncToCloud = true) {
    try {
        localStorage.setItem(RESPONDER_SNIPPETS_KEY, JSON.stringify(AppState.templates || []));
    } catch (e) {}
    if (AppState && AppState.settings) {
        AppState.settings.responderSnippets = Array.isArray(AppState.templates) ? AppState.templates.map(s => ({ ...s })) : [];
        persistLocalSettingsCache();
        if (syncToCloud && typeof saveAllSettingsToCloud === 'function') {
            saveAllSettingsToCloud(true, { skipUiRefresh: true, preserveResponderSnippets: true, allowPendingEditsOnly: true });
        }
    }
}

function renderSnippets() {
    loadResponderSnippetsStorage();
    const container = document.getElementById('snippetCardsContainer');
    if(!container) return;
    container.innerHTML = '';
    if(!AppState.templates || AppState.templates.length === 0) return;

    AppState.templates.forEach((s, idx) => {
        const card = document.createElement('div');
        card.className = 'glass-panel p-4 rounded-xl flex flex-col justify-between gap-3 border border-slate-700/80 hover:border-sky-500/50 transition';
        card.innerHTML = `
            <div>
                <div class="flex items-center justify-between mb-1.5">
                    <h4 class="font-bold text-xs text-sky-400 uppercase tracking-wider">${escapeHtml(s.title)}</h4>
                    <button type="button" onclick="deleteSnippet(${idx})" class="text-slate-500 hover:text-rose-400 text-xs"><svg class="w-3.5 h-3.5 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                </div>
                <p class="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-950/60 p-2.5 rounded border border-slate-800/80">${escapeHtml(s.text)}</p>
            </div>
            <button type="button" onclick="copySnippetText(${idx})" class="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded shadow transition flex items-center justify-center gap-1.5 border border-slate-700">
                <span>📋</span> <span>Copy Response</span>
            </button>
        `;
        container.appendChild(card);
    });
}

function copySnippetText(idx) {
    const s = AppState.templates[idx];
    if(!s) return;
    navigator.clipboard.writeText(s.text).then(() => showToast("Response copied to clipboard!"));
}

function openSnippetModal() { document.getElementById('snippetModal').style.display = 'flex'; }
function closeSnippetModal() { document.getElementById('snippetModal').style.display = 'none'; }

function saveSnippet() {
    const title = document.getElementById('newSnippetTitle').value.trim();
    const text = document.getElementById('newSnippetText').value.trim();
    if(!title || !text) { showSystemAlert("Missing Fields", "Please provide both a title and response text.", "⚠️"); return; }
    loadResponderSnippetsStorage();
    AppState.templates.push({ title, text });
    saveResponderSnippetsStorage(true);
    document.getElementById('newSnippetTitle').value = '';
    document.getElementById('newSnippetText').value = '';
    closeSnippetModal();
    renderSnippets();
    showToast("Response snippet saved!");
}

function deleteSnippet(idx) {
    showSystemConfirm("Delete Snippet", "Are you sure you want to delete this snippet?", () => {
        loadResponderSnippetsStorage();
        AppState.templates.splice(idx, 1);
        saveResponderSnippetsStorage(true);
        renderSnippets();
    });
}

function isWeekendDay(year, monthIndex, day) {
    const dow = new Date(year, monthIndex, day).getDay();
    return dow === 0 || dow === 6;
}

const DEFAULT_PH_FIXED_HOLIDAYS_MMDD = new Set([
    '01-01', // New Year's Day
    '04-09', // Araw ng Kagitingan
    '05-01', // Labor Day
    '06-12', // Independence Day
    '11-30', // Bonifacio Day
    '12-25', // Christmas Day
    '12-30'  // Rizal Day
]);

function isDateNonWorking(isoStr) {
    if (!isoStr) return false;
    const parts = isoStr.split('-');
    if (parts.length !== 3) return false;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const mmdd = parts[1] + '-' + parts[2];
    const defaultNonWorking = isWeekendDay(y, m, d) || DEFAULT_PH_FIXED_HOLIDAYS_MMDD.has(mmdd);
    const manuallyToggled = (AppState.toggledOffDates || []).includes(isoStr);
    return defaultNonWorking ? !manuallyToggled : manuallyToggled;
}

function addWorkingDays(startDateStr, daysToAdd) {
    let iso = startDateStr.includes('/') ? mmddyyyyToISO(startDateStr) : startDateStr;
    let parts = iso.split('-');
    if (parts.length !== 3) return startDateStr;

    let current = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    let added = 0;

    while (added < daysToAdd) {
        current.setDate(current.getDate() + 1);
        const y = current.getFullYear();
        const m = current.getMonth();
        const d = current.getDate();
        const checkIso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (!isDateNonWorking(checkIso)) added++;
    }

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return `${months[current.getMonth()]} ${current.getDate()}, ${current.getFullYear()}`;
}

function runWorkdayCalculator() {
    const startIso = document.getElementById('calcStartDate')?.value;
    if (!startIso) return;
    setCalcDateValue(startIso);

    const dueDateStr = addWorkingDays(startIso, 20);
    const summaryEl = document.getElementById('calcResultSummary');
    if (summaryEl) {
        summaryEl.innerHTML = `
            <div><strong>Start Date:</strong> <span class="font-mono text-white">${isoToMMDDYYYY(startIso)}</span></div>
            <div><strong>20th Working Day Due Date:</strong> <span class="font-extrabold text-emerald-400">${escapeHtml(dueDateStr)}</span></div>
            <div class="text-[11px] text-slate-400">Excludes weekends unless manually toggled ON, and excludes configured holidays/non-working dates.</div>
        `;
    }
    renderCalcCalendar();
}

function changeCalcMonth(delta) {
    calcCurrentMonth += delta;
    if (calcCurrentMonth > 11) { calcCurrentMonth = 0; calcCurrentYear++; }
    if (calcCurrentMonth < 0) { calcCurrentMonth = 11; calcCurrentYear--; }
    renderCalcCalendar();
}

async function toggleCalendarOffDate(isoStr) {
    if (!canUserEditWorkdayOffDates()) {
        showSystemAlert("Access Restricted", "Only AdminTL or Super Admin can modify non-working / holiday calendar dates.", "🔒");
        return;
    }
    const idx = AppState.toggledOffDates.indexOf(isoStr);
    if (idx >= 0) {
        AppState.toggledOffDates.splice(idx, 1);
    } else {
        AppState.toggledOffDates.push(isoStr);
    }
    AppState.toggledOffDates.sort();
    await saveOffDatesStorage(true);
    renderCalcCalendar();
    runWorkdayCalculator();
}

async function resetOffDates() {
    if (!canUserEditWorkdayOffDates()) {
        showSystemAlert("Access Restricted", "Only AdminTL or Super Admin can reset non-working / holiday calendar dates.", "🔒");
        return;
    }
    showSystemConfirm("Reset Off Dates", "Clear all manually toggled non-working / holiday dates?", async () => {
        AppState.toggledOffDates = [];
        await saveOffDatesStorage(true);
        renderCalcCalendar();
        runWorkdayCalculator();
        showToast("All manually toggled off dates cleared.");
    });
}

function renderSavedOffDatesSummary() {
    const container = document.getElementById('savedOffDatesSummary');
    if (!container) return;
    const list = AppState.toggledOffDates || [];
    const canEdit = canUserEditWorkdayOffDates();
    if (list.length === 0) {
        container.innerHTML = `<span class="text-[11px] text-slate-500 italic">No manually toggled dates saved.</span>`;
        return;
    }
    container.innerHTML = list.map(iso => `
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-amber-300">
            ${escapeHtml(isoToMMDDYYYY(iso))}
            ${canEdit ? `<button type="button" onclick="toggleCalendarOffDate('${iso}')" class="off-date-remove-btn text-rose-400 hover:text-rose-200 font-bold"><svg class="w-3.5 h-3.5 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>` : ''}
        </span>
    `).join('');
}

function renderCalcCalendar() {
    const grid = document.getElementById('calcCalendarGrid');
    const title = document.getElementById('calcMonthTitle');
    if (!grid || !title) return;

    const monthsNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    title.textContent = `${monthsNames[calcCurrentMonth]} ${calcCurrentYear}`;

    const startIso = document.getElementById('calcStartDate')?.value || '';
    const canEdit = canUserEditWorkdayOffDates();

    let html = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d =>
        `<div class="text-[10px] font-extrabold uppercase text-slate-500 py-1">${d}</div>`
    ).join('');

    const firstDay = new Date(calcCurrentYear, calcCurrentMonth, 1).getDay();
    const daysInMonth = new Date(calcCurrentYear, calcCurrentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        html += `<div></div>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${calcCurrentYear}-${String(calcCurrentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const off = isDateNonWorking(iso);
        const isStart = iso === startIso;

        let cls = off
            ? "bg-rose-950/60 text-rose-300 border border-rose-800/60"
            : "bg-slate-950 text-slate-200 border border-slate-800 hover:border-sky-500";
        if (isStart) cls += " ring-2 ring-sky-400";
        if (!canEdit) cls += " opacity-75 cursor-not-allowed";

        html += `
            <button type="button" onclick="toggleCalendarOffDate('${iso}')" class="calc-date-toggle-btn p-2 rounded-lg text-xs font-mono font-bold transition flex flex-col items-center justify-center ${cls}" title="${isoToMMDDYYYY(iso)}">
                <span>${day}</span>
                <span class="text-[9px] uppercase">${off ? 'OFF' : 'WORK'}</span>
            </button>
        `;
    }

    grid.innerHTML = html;
}

function getEndorseDraftStorageKey(ticketRefNo = "") {
    const cleanRef = String(ticketRefNo || "").trim().toLowerCase() || "general";
    return `LTO_ENDORSE_DRAFT_${String(currentUser.username || "user").toLowerCase()}_${cleanRef}`;
}

function saveEndorseModalDraft(ticketRefNo = "") {
    const draft = {
        ticketIndex: document.getElementById('endorseTicketIndex')?.value || '',
        referralNo: ticketRefNo || '',
        officeKey: document.getElementById('endOfficeSelect')?.value || '',
        chiefName: document.getElementById('endChiefName')?.value || '',
        position: document.getElementById('endPosition')?.value || '',
        agencyName: document.getElementById('endAgencyName')?.value || '',
        officeAddress: document.getElementById('endOfficeAddress')?.value || '',
        emailAddress: document.getElementById('endEmailAddress')?.value || '',
        rdmpaoEmail: document.getElementById('endRdmpaoEmail')?.value || '',
        complainantName: document.getElementById('endComplainantName')?.value || '',
        complainantEmail: document.getElementById('endComplainantEmail')?.value || '',
        briefDescription: document.getElementById('endBriefDescription')?.value || '',
        fontFamily: document.getElementById('endFontFamily')?.value || 'font-arial',
        sigType: document.querySelector('input[name="sigType"]:checked')?.value || 'esign',
        arrangeMode: document.getElementById('endAttachmentArrangeMode')?.value || 'custom',
        layoutMode: document.getElementById('endAttachmentLayoutMode')?.value || 'two_per_page',
        attachments: (endorseAttachments || []).map(att => ({
            id: att.id,
            name: att.name,
            type: att.type,
            dataUrl: att.dataUrl,
            pages: Array.isArray(att.pages) ? [...att.pages] : []
        }))
    };
    lastEndorseModalDraft = draft;
    try {
        sessionStorage.setItem(getEndorseDraftStorageKey(ticketRefNo), JSON.stringify(draft));
    } catch (e) {}
}

function loadEndorseModalDraft(ticketRefNo = "") {
    let draft = null;
    try {
        const raw = sessionStorage.getItem(getEndorseDraftStorageKey(ticketRefNo));
        if (raw) draft = JSON.parse(raw);
    } catch (e) {}
    if (!draft && lastEndorseModalDraft && (!ticketRefNo || lastEndorseModalDraft.referralNo === ticketRefNo)) {
        draft = lastEndorseModalDraft;
    }
    return draft;
}

function clearEndorseModalDraft(ticketRefNo = "") {
    lastEndorseModalDraft = null;
    try {
        sessionStorage.removeItem(getEndorseDraftStorageKey(ticketRefNo));
    } catch (e) {}
}

let endorseAttachments = [];
let activeEndorseTicket = null;
let lastGeneratedEndorseData = null;

if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

function triggerEndorseFilePicker() {
    const input = document.getElementById('endAttachmentFiles');
    if (input) {
        input.value = '';
        input.click();
    }
}

function handleEndorseDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    const dz = document.getElementById('endAttachmentDropzone');
    if (dz) dz.classList.add('border-sky-400', 'bg-sky-950/20');
}

function handleEndorseDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    const dz = document.getElementById('endAttachmentDropzone');
    if (dz) dz.classList.remove('border-sky-400', 'bg-sky-950/20');
}

function handleEndorseFilesDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    const dz = document.getElementById('endAttachmentDropzone');
    if (dz) dz.classList.remove('border-sky-400', 'bg-sky-950/20');
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
        processEndorseFiles(files);
    }
}

function handleEndorseFilesSelected(e) {
    const files = Array.from(e.target?.files || []);
    if (files.length > 0) {
        processEndorseFiles(files);
    }
}

function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function compressImageDataUrl(dataUrl, maxDim = 1600, quality = 0.85) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
                if (w >= h) {
                    h = Math.round((h * maxDim) / w);
                    w = maxDim;
                } else {
                    w = Math.round((w * maxDim) / h);
                    h = maxDim;
                }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
    });
}

async function renderPdfFileToPageImages(file) {
    if (!window.pdfjsLib) {
        throw new Error("PDF renderer is not available.");
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        pages.push(canvas.toDataURL('image/jpeg', 0.86));
    }
    return pages;
}

async function processEndorseFiles(files) {
    const validFiles = files.filter(f => {
        const isImg = f.type && f.type.startsWith('image/');
        const isPdf = (f.type === 'application/pdf') || f.name.toLowerCase().endsWith('.pdf');
        return isImg || isPdf;
    });

    if (validFiles.length === 0) {
        showSystemAlert("Unsupported File", "Please attach image files (JPG, PNG, WEBP) or PDF files.", "⚠️");
        return;
    }

    showToast(`Processing ${validFiles.length} attachment(s)...`);

    for (const file of validFiles) {
        try {
            const id = 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
            if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
                const pageImages = await renderPdfFileToPageImages(file);
                endorseAttachments.push({
                    id,
                    name: file.name,
                    type: 'pdf',
                    dataUrl: pageImages[0] || '',
                    pages: pageImages
                });
            } else {
                const rawUrl = await readFileAsDataUrl(file);
                const compressedUrl = await compressImageDataUrl(rawUrl);
                endorseAttachments.push({
                    id,
                    name: file.name,
                    type: 'image',
                    dataUrl: compressedUrl,
                    pages: [compressedUrl]
                });
            }
        } catch (err) {
            console.warn("Attachment processing error:", err);
            showSystemAlert("Attachment Error", `Could not process "${file.name}".`, "⚠️");
        }
    }

    const arrangeSel = document.getElementById('endAttachmentArrangeMode');
    if (arrangeSel && arrangeSel.value !== 'custom') {
        sortEndorseAttachmentsByMode(arrangeSel.value);
    }
    renderEndorseAttachmentsList();
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function sortEndorseAttachmentsByMode(mode) {
    if (!Array.isArray(endorseAttachments) || endorseAttachments.length < 2) return;
    if (mode === 'name_asc') {
        endorseAttachments.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    } else if (mode === 'name_desc') {
        endorseAttachments.sort((a, b) => b.name.localeCompare(a.name, undefined, { sensitivity: 'base' }));
    } else if (mode === 'images_first') {
        endorseAttachments.sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === 'image' ? -1 : 1;
        });
    } else if (mode === 'pdfs_first') {
        endorseAttachments.sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === 'pdf' ? -1 : 1;
        });
    }
}

function applyEndorseAttachmentArrange(mode) {
    if (mode && mode !== 'custom') {
        sortEndorseAttachmentsByMode(mode);
        renderEndorseAttachmentsList();
    }
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function onEndorseLayoutModeChange(mode) {
    const modeLabel = mode === 'two_per_page'
        ? '2 Items per Page'
        : (mode === 'stacked_same_page' ? 'Stacked on Same Page' : '1 Item per Page');
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
    showToast(`Attachment layout set to ${modeLabel}.`);
}

function moveEndorseAttachment(idx, delta) {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= endorseAttachments.length) return;
    const temp = endorseAttachments[idx];
    endorseAttachments[idx] = endorseAttachments[targetIdx];
    endorseAttachments[targetIdx] = temp;

    const arrangeSel = document.getElementById('endAttachmentArrangeMode');
    if (arrangeSel) arrangeSel.value = 'custom';

    renderEndorseAttachmentsList();
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function removeEndorseAttachment(idx) {
    endorseAttachments.splice(idx, 1);
    renderEndorseAttachmentsList();
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function clearAllEndorseAttachments() {
    endorseAttachments = [];
    renderEndorseAttachmentsList();
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function renderEndorseAttachmentsList() {
    const container = document.getElementById('endAttachmentListContainer');
    const clearBtn = document.getElementById('btnClearEndorseAttachments');
    const arrangeBar = document.getElementById('endAttachmentArrangeBar');
    if (!container) return;

    if (clearBtn) {
        clearBtn.classList.toggle('hidden', endorseAttachments.length === 0);
    }
    if (arrangeBar) {
        arrangeBar.classList.toggle('hidden', endorseAttachments.length === 0);
    }

    if (endorseAttachments.length === 0) {
        container.innerHTML = `<p class="text-[11px] text-slate-500">No files attached. Drag &amp; drop or click <strong>+ Attach Files</strong> to include images or PDFs.</p>`;
        return;
    }

    container.innerHTML = endorseAttachments.map((att, idx) => {
        const badge = att.type === 'pdf'
            ? `<span class="px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800/60 text-[9px] font-extrabold">PDF • ${att.pages.length}p</span>`
            : `<span class="px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800/60 text-[9px] font-extrabold">IMG</span>`;
        const thumbHtml = att.dataUrl
            ? `<img src="${att.dataUrl}" class="w-9 h-9 rounded object-cover border border-slate-700 shrink-0 bg-white" />`
            : `<div class="w-9 h-9 rounded bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-400 shrink-0">FILE</div>`;

        return `
            <div class="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-lg p-2">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="text-[11px] font-mono font-bold text-slate-400 w-5 text-center shrink-0">${idx + 1}.</span>
                    ${thumbHtml}
                    <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                            ${badge}
                            <span class="text-xs font-semibold text-white truncate">${escapeHtml(att.name)}</span>
                        </div>
                    </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="moveEndorseAttachment(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="px-1.5 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 rounded text-[10px] font-bold" title="Move Up">▲</button>
                    <button type="button" onclick="moveEndorseAttachment(${idx}, 1)" ${idx === endorseAttachments.length - 1 ? 'disabled' : ''} class="px-1.5 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-slate-200 rounded text-[10px] font-bold" title="Move Down">▼</button>
                    <button type="button" onclick="removeEndorseAttachment(${idx})" class="px-2 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded text-[10px] font-bold" title="Remove"><svg class="w-3.5 h-3.5 inline-block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button>
                </div>
            </div>
        `;
    }).join('');
}

function buildEndorsementAttachmentsHtml() {
    if (!Array.isArray(endorseAttachments) || endorseAttachments.length === 0) return '';

    const layoutMode = document.getElementById('endAttachmentLayoutMode')?.value || 'two_per_page';
    const flattenedItems = [];
    endorseAttachments.forEach((att, attIdx) => {
        const pages = Array.isArray(att.pages) && att.pages.length > 0 ? att.pages : (att.dataUrl ? [att.dataUrl] : []);
        pages.forEach((imgUrl, pIdx) => {
            const pageLabel = pages.length > 1 ? `${att.name} (Page ${pIdx + 1} of ${pages.length})` : att.name;
            flattenedItems.push({
                order: attIdx + 1,
                label: pageLabel,
                src: imgUrl
            });
        });
    });

    if (flattenedItems.length === 0) return '';

    if (layoutMode === 'stacked_same_page') {
        const stackedCards = flattenedItems.map((item) => `
            <div class="bg-white flex justify-center overflow-hidden" style="width: 88%; margin: 0 auto; break-inside: avoid; page-break-inside: avoid;">
                <img src="${item.src}" style="width: 100%; max-width: 100%; height: auto; max-height: 300px; object-fit: contain;" class="rounded block" />
            </div>
        `).join('');

        return `
            <div class="report-a4-page report-page-break" style="justify-content: flex-start; gap: 12px;">
                <div class="flex flex-col items-center gap-3 w-full">${stackedCards}</div>
            </div>
        `;
    }

    if (layoutMode === 'two_per_page') {
        let pagesHtml = '';
        for (let i = 0; i < flattenedItems.length; i += 2) {
            const pair = flattenedItems.slice(i, i + 2);
            const pairCards = pair.map((item) => `
                <div class="bg-white flex items-center justify-center overflow-hidden" style="width: 88%; margin: 0 auto; break-inside: avoid; page-break-inside: avoid;">
                    <img src="${item.src}" style="width: 100%; max-width: 100%; height: auto; max-height: 460px; object-fit: contain;" class="rounded block" />
                </div>
            `).join('');

            pagesHtml += `
                <div class="report-a4-page report-page-break" style="justify-content: flex-start; gap: 16px;">
                    <div class="flex flex-col items-center justify-start gap-4 w-full">${pairCards}</div>
                </div>
            `;
        }
        return pagesHtml;
    }

    return flattenedItems.map((item) => `
        <div class="report-a4-page report-page-break" style="justify-content: center;">
            <div class="flex-1 flex items-center justify-center">
                <img src="${item.src}" class="max-w-full max-h-[880px] w-auto h-auto object-contain rounded" />
            </div>
        </div>
    `).join('');
}

function populateEndorseChiefDropdown(regionIdx, preferredName = "") {
    const chiefSel = document.getElementById('endChiefNameSelect');
    if (!chiefSel) return;

    const region = AppState.directory[regionIdx];
    const officials = getRegionOfficialsList(regionIdx);

    const options = [];
    if (region && region.chief) {
        options.push({
            name: region.chief,
            position: region.position || 'Regional Director',
            roleRank: region.position || 'Regional Director',
            email: region.email || ''
        });
    }
    officials.forEach(off => {
        if (off.name && !options.some(o => o.name.toLowerCase() === off.name.toLowerCase())) {
            const rankVal = off.roleRank || off.position || 'Official';
            options.push({
                name: off.name,
                position: rankVal,
                roleRank: rankVal,
                email: off.email || (region ? region.email : '')
            });
        }
    });

    chiefSel.innerHTML = options.length > 0
        ? options.map((o, i) => `<option value="${i}">${escapeHtml(o.name)} (${escapeHtml(o.position)})</option>`).join('')
        : `<option value="">-- Manual Entry --</option>`;

    chiefSel.dataset.optionsJson = JSON.stringify(options);

    if (options.length > 0) {
        let matchIdx = 0;
        if (preferredName) {
            const foundIdx = options.findIndex(o => o.name.toLowerCase().includes(preferredName.toLowerCase()) || preferredName.toLowerCase().includes(o.name.toLowerCase()));
            if (foundIdx >= 0) matchIdx = foundIdx;
        }
        chiefSel.value = String(matchIdx);
        const chosen = options[matchIdx];
        document.getElementById('endChiefName').value = chosen.name;
        document.getElementById('endPosition').value = chosen.position;
        if (chosen.email) {
            document.getElementById('endEmailAddress').value = chosen.email;
            document.getElementById('endRdmpaoEmail').value = chosen.email;
        }
    }
}

function onEndorseChiefDropdownChange(selectedIdxStr) {
    const chiefSel = document.getElementById('endChiefNameSelect');
    if (!chiefSel || selectedIdxStr === "") return;
    try {
        const options = JSON.parse(chiefSel.dataset.optionsJson || '[]');
        const chosen = options[parseInt(selectedIdxStr, 10)];
        if (chosen) {
            document.getElementById('endChiefName').value = chosen.name || '';
            document.getElementById('endPosition').value = chosen.position || '';
            if (chosen.email) {
                document.getElementById('endEmailAddress').value = chosen.email;
                document.getElementById('endRdmpaoEmail').value = chosen.email;
            }
        }
    } catch (e) {}
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function openEndorseModal(idx) {
    ensureDirectoryOfficialsInitialized();
    const t = AppState.tickets[idx];
    if (!t) return;
    if (!canEndorseTicket(t)) {
        showSystemAlert("Access Restricted", "You can only generate endorsement letters for ticket logs assigned to your own Admin account.", "🔒");
        return;
    }

    activeEndorseTicket = t;
    document.getElementById('endorseTicketIndex').value = idx;

    const sel = document.getElementById('endOfficeSelect');
    sel.innerHTML = '';
    AppState.directory.forEach((d, i) => {
        sel.innerHTML += `<option value="${i}">${escapeHtml(d.office)} (${escapeHtml(d.code)})</option>`;
    });

    const savedDraft = loadEndorseModalDraft(t.referralNo || '');

    if (savedDraft) {
        if (savedDraft.officeKey !== "" && AppState.directory[parseInt(savedDraft.officeKey, 10)]) {
            sel.value = savedDraft.officeKey;
            populateEndorseChiefDropdown(parseInt(savedDraft.officeKey, 10), savedDraft.chiefName || '');
        } else {
            sel.value = "0";
            populateEndorseChiefDropdown(0);
        }
        document.getElementById('endChiefName').value = savedDraft.chiefName || '';
        document.getElementById('endPosition').value = savedDraft.position || '';
        document.getElementById('endAgencyName').value = savedDraft.agencyName || '';
        document.getElementById('endOfficeAddress').value = savedDraft.officeAddress || '';
        document.getElementById('endEmailAddress').value = savedDraft.emailAddress || '';
        document.getElementById('endRdmpaoEmail').value = savedDraft.rdmpaoEmail || '';
        document.getElementById('endComplainantName').value = savedDraft.complainantName || t.complainantName || '';
        document.getElementById('endComplainantEmail').value = savedDraft.complainantEmail || '';
        document.getElementById('endBriefDescription').value = savedDraft.briefDescription || '';
        if (document.getElementById('endFontFamily')) document.getElementById('endFontFamily').value = savedDraft.fontFamily || 'font-arial';
        const sigRadio = document.querySelector(`input[name="sigType"][value="${savedDraft.sigType || 'esign'}"]`);
        if (sigRadio) sigRadio.checked = true;
        if (document.getElementById('endAttachmentArrangeMode')) document.getElementById('endAttachmentArrangeMode').value = savedDraft.arrangeMode || 'custom';
        if (document.getElementById('endAttachmentLayoutMode')) document.getElementById('endAttachmentLayoutMode').value = savedDraft.layoutMode || 'two_per_page';
        endorseAttachments = Array.isArray(savedDraft.attachments) ? savedDraft.attachments : [];
    } else {
        let defaultIdx = 0;
        const combinedText = `${t.actionTaken || ''} ${t.remarks || ''} ${t.ticketDetails || ''}`.toLowerCase();
        const foundIdx = AppState.directory.findIndex(d => {
            const codeMatch = d.code && new RegExp(`\\b${d.code.toLowerCase()}\\b`).test(combinedText);
            const officeMatch = d.office && combinedText.includes(d.office.toLowerCase());
            const regionNumMatch = d.office && /region\s*4-?a/i.test(combinedText) && /4-?a|iv-?a/i.test(d.office);
            return codeMatch || officeMatch || regionNumMatch;
        });
        if (foundIdx >= 0) defaultIdx = foundIdx;
        sel.value = String(defaultIdx);

        onRegionDirectorySelect(String(defaultIdx));
        document.getElementById('endComplainantName').value = t.complainantName || '';
        document.getElementById('endComplainantEmail').value = '';
        document.getElementById('endBriefDescription').value = '';
        if (document.getElementById('endFontFamily')) document.getElementById('endFontFamily').value = 'font-arial';
        const defaultSigRadio = document.querySelector('input[name="sigType"][value="esign"]');
        if (defaultSigRadio) defaultSigRadio.checked = true;
        if (document.getElementById('endAttachmentArrangeMode')) document.getElementById('endAttachmentArrangeMode').value = 'custom';
        if (document.getElementById('endAttachmentLayoutMode')) document.getElementById('endAttachmentLayoutMode').value = 'two_per_page';
        endorseAttachments = [];
    }

    renderEndorseAttachmentsList();
    document.getElementById('endorseModal').style.display = 'flex';
}

function onRegionDirectorySelect(idxStr) {
    ensureDirectoryOfficialsInitialized();
    const idx = parseInt(idxStr, 10);
    const d = AppState.directory[idx];
    if (!d) return;
    const agencyCode = (d.code && d.code !== '-') ? d.code : ((d.office && d.office !== '-') ? d.office : '');
    document.getElementById('endAgencyName').value = agencyCode ? `Land Transportation Office – ${agencyCode}` : 'Land Transportation Office';
    document.getElementById('endOfficeAddress').value = d.address || '';
    document.getElementById('endEmailAddress').value = d.email || '';
    document.getElementById('endRdmpaoEmail').value = d.email || '';
    populateEndorseChiefDropdown(idx);
    saveEndorseModalDraft(activeEndorseTicket?.referralNo || '');
}

function closeEndorseModal(discardDraft = false) {
    if (discardDraft) {
        clearEndorseModalDraft(activeEndorseTicket?.referralNo || '');
        endorseAttachments = [];
        renderEndorseAttachmentsList();
    } else if (activeEndorseTicket) {
        saveEndorseModalDraft(activeEndorseTicket.referralNo || '');
    }
    document.getElementById('endorseModal').style.display = 'none';
}

function closeEndorsePreviewModal() {
    setEndorsementEditState(false);
    const modal = document.getElementById('endorsePreviewModal');
    if (modal) {
        delete modal.dataset.previewSource;
        modal.style.display = 'none';
    }
}

function printEndorsementLetter() {
    if (isEndorseLetterEditing) {
        setEndorsementEditState(false);
    }
    const modal = document.getElementById('endorsePreviewModal');
    const sourceMode = modal?.dataset?.previewSource || 'endorse';
    const printClass = sourceMode === 'report'
        ? 'printing-report'
        : (sourceMode === 'master-landscape' ? 'printing-report printing-master-landscape' : 'printing-endorse');
    printClass.split(' ').forEach(c => document.body.classList.add(c));
    setTimeout(() => {
        const fittedNodes = (sourceMode === 'report' || sourceMode === 'master-landscape') ? autoFitReportPagesForPrint() : [];
        window.print();
        setTimeout(() => {
            fittedNodes.forEach(el => { el.style.zoom = ''; });
            printClass.split(' ').forEach(c => document.body.classList.remove(c));
        }, 400);
    }, 150);
}

function generateEndorsementLetter(e) {
    e.preventDefault();
    const idx = parseInt(document.getElementById('endorseTicketIndex').value, 10);
    const t = AppState.tickets[idx] || activeEndorseTicket;
    if (!t) return;

    saveEndorseModalDraft(t.referralNo || '');

    const chiefNameRaw = document.getElementById('endChiefName').value.trim();
    const chiefName = escapeHtml(chiefNameRaw);
    const chiefPosition = escapeHtml(document.getElementById('endPosition').value.trim());
    const agencyName = escapeHtml(document.getElementById('endAgencyName').value.trim());
    const officeAddress = escapeHtml(document.getElementById('endOfficeAddress').value.trim());
    const emailAddress = escapeHtml(document.getElementById('endEmailAddress').value.trim() || 'rdmpao@lto.gov.ph');
    const rdmpaoEmail = escapeHtml(document.getElementById('endRdmpaoEmail').value.trim() || emailAddress);
    const complainantName = escapeHtml(document.getElementById('endComplainantName').value.trim());
    const complainantEmail = escapeHtml(document.getElementById('endComplainantEmail').value.trim() || '—');
    const briefDescInput = document.getElementById('endBriefDescription').value.trim();

    const selectedChiefIdx = document.getElementById('endChiefNameSelect')?.value;
    let selectedRoleRank = '';
    try {
        const opts = JSON.parse(document.getElementById('endChiefNameSelect')?.dataset?.optionsJson || '[]');
        if (selectedChiefIdx !== '' && opts[parseInt(selectedChiefIdx, 10)]) {
            selectedRoleRank = opts[parseInt(selectedChiefIdx, 10)].roleRank || opts[parseInt(selectedChiefIdx, 10)].position || '';
        }
    } catch (err) {}
    const effectiveRank = String(selectedRoleRank || document.getElementById('endPosition')?.value || '').trim();
    const rankLower = effectiveRank.toLowerCase();
    let computedSalutationTitle = '';
    if (rankLower === 'regional director') computedSalutationTitle = 'Director';
    else if (rankLower === 'assistant secretary') computedSalutationTitle = 'Assistant Secretary';
    else if (rankLower === 'executive director') computedSalutationTitle = 'Executive Director';
    else if (rankLower === 'officer-in-charge' || rankLower === 'oic') computedSalutationTitle = 'Officer-In-Charge';
    else if (rankLower === 'head') computedSalutationTitle = 'Head';
    else if (rankLower === 'division chief' || rankLower === 'chief') computedSalutationTitle = 'Chief';
    else if (effectiveRank) computedSalutationTitle = effectiveRank;
    else {
        const titleMatch = chiefNameRaw.match(/^(ATTY\.|ENGR\.|DIR\.|MR\.|MS\.|MRS\.)\s+/i);
        computedSalutationTitle = titleMatch
            ? (titleMatch[1].charAt(0).toUpperCase() + titleMatch[1].slice(1).toLowerCase())
            : 'Director';
    }
    const salutationTitle = escapeHtml(computedSalutationTitle);
    const nameParts = chiefNameRaw
        .replace(/^(ATTY\.|ENGR\.|DIR\.|MR\.|MS\.|MRS\.)\s+/i, '')
        .replace(/,?\s+\b(JR\.?|SR\.?|II|III|IV|V)$/i, '')
        .trim()
        .split(/\s+/);
    const chiefLastRaw = nameParts.length > 0 ? nameParts[nameParts.length - 1].replace(/,+$/, '') : chiefNameRaw;
    const chiefLastName = escapeHtml(chiefLastRaw.charAt(0).toUpperCase() + chiefLastRaw.slice(1).toLowerCase());

    const fontFamily = document.getElementById('endFontFamily')?.value || 'font-arial';
    const sigType = document.querySelector('input[name="sigType"]:checked')?.value || 'esign';

    const ticketRefNo = escapeHtml(t.referralNo || 'N/A');
    const platformRaw = String(t.platform || 'FACEBOOK').trim().toUpperCase();
    const platform = escapeHtml(platformRaw === 'FACEBOOK' ? 'Facebook Messenger' : (t.platform || 'Facebook Messenger'));

    const dateReceivedFormatted = escapeHtml(formatDayMonthYear(t.dateReceived || getTodayMMDDYYYY()));
    const todayDate = escapeHtml(formatDayMonthYear(new Date()));

    const dueDateStr = addWorkingDays(t.dateReceived || getTodayMMDDYYYY(), 20);
    const dueDateISO = parseEndorsementDueDateToISO(dueDateStr);
    if (dueDateISO) {
        t.extraData = { ...(t.extraData || {}), endorseDeadlineISO: dueDateISO, endorseDueDateDisplay: dueDateStr };
        saveStorage();
    }
    const dueDate = escapeHtml(formatDueDateWithWeekday(dueDateStr));

    const ticketSubjectTerm = escapeHtml(resolveTicketSubjectTerm(t));
    const includeShowCause = isTrafficViolationConcern(t);

    const forwardedClause = (platformRaw === 'IMKC' || /isumbong/i.test(t.ticketDetails || ''))
        ? ' and subsequently forwarded to “Isumbong mo kay Chief” (ltoco.feedback@gmail.com)'
        : '';

    const briefDescription = briefDescInput
        ? escapeHtml(briefDescInput)
        : `regarding <strong>${escapeHtml(t.category || 'the concern raised')}</strong>${t.ticketDetails ? ` (${escapeHtml(t.ticketDetails)})` : ''}`;

    const formCfg = getEndorsementFormConfig();
    const signatureBlock = sigType === 'esign'
        ? `<div style="font-size:12pt;color:#000;padding-left:28px;margin-bottom:2px;">[SIGNED]</div>
           <p style="font-weight:700;text-transform:uppercase;font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigName || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigName)}</p>
           <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigTitle || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigTitle)}</p>
           <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigOffice || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigOffice)}</p>`
        : `<div style="height:44px;"></div>
           <p style="font-weight:700;text-transform:uppercase;font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigName || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigName)}</p>
           <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigTitle || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigTitle)}</p>
           <p style="font-size:12pt;color:#000;line-height:1.25;margin:0;">${escapeHtml(formCfg.sigOffice || STANDARD_ENDORSEMENT_TEMPLATE_FIELDS.sigOffice)}</p>`;

    const selectedRegionObj = AppState.directory[parseInt(document.getElementById('endOfficeSelect')?.value || '0', 10)] || {};

    lastGeneratedEndorseData = {
        todayDate,
        dateReceivedFormatted,
        chiefName,
        salutationTitle,
        chiefLastName,
        chiefPosition,
        agencyName,
        officeName: escapeHtml(selectedRegionObj.office || agencyName),
        officeAddress,
        emailAddress,
        rdmpaoEmail,
        complainantName,
        complainantEmail,
        platform,
        ticketSubjectTerm,
        forwardedClause,
        briefDescription,
        dueDate,
        ticketRefNo,
        includeShowCause,
        signatureBlock
    };

    const attachmentHtml = buildEndorsementAttachmentsHtml();
    const customDocxHtml = String(AppState.settings.endorsementDocxTemplateHtml || '').trim();
    const letterBodyHtml = customDocxHtml
        ? renderDocxEndorsementTemplateHtml(customDocxHtml, {
            ...lastGeneratedEndorseData,
            attachmentHtml: ''
        })
        : renderStandardEndorsementLetterHtml({
            ...lastGeneratedEndorseData,
            attachmentHtml: ''
        });

    const fontClass = fontFamily === 'font-serif' ? 'font-serif' : (fontFamily === 'font-sans' ? 'font-sans' : 'font-arial');
    const printArea = document.getElementById('endorseLetterPrintArea');
    printArea.className = '';
    printArea.innerHTML = `
        <div class="report-a4-page ${fontClass}" style="justify-content: flex-start; padding: 20mm 22mm;">
            ${letterBodyHtml}
        </div>
        ${attachmentHtml}
    `;

    setEndorsementEditState(false);
    document.getElementById('endorseModal').style.display = 'none';
    const previewModal = document.getElementById('endorsePreviewModal');
    previewModal.dataset.previewSource = 'endorse';
    previewModal.style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {
    initSystem();
});


/* ============================================================================
   KEYBOARD SHORTCUTS (NON-INTRUSIVE)
   ============================================================================ */
document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
        const modals = [
            'duplicateWarningModal',
            'systemModal',
            'viewTicketModal',
            'ticketModal',
            'endorsePreviewModal',
            'endorseModal',
            'reportConfigModal',
            'endorseHeaderConfigModal',
            'snippetModal',
            'directoryModal',
            'officialModal',
            'userModal',
            'settingItemModal',
            'signatoryModal',
            'myAccountModal',
            'logoutModal'
        ];
        for (const id of modals) {
            const el = document.getElementById(id);
            if (el && el.style.display === 'flex') {
                el.style.display = 'none';
                e.preventDefault();
                return;
            }
        }
        closeGlobalSystemDatePicker();
        closeCalcSystemDatePicker();
        return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const ticketModal = document.getElementById('ticketModal');
        if (ticketModal && ticketModal.style.display === 'flex') {
            e.preventDefault();
            const form = ticketModal.querySelector('form');
            if (form) form.requestSubmit();
            return;
        }
        const endorseModal = document.getElementById('endorseModal');
        if (endorseModal && endorseModal.style.display === 'flex') {
            e.preventDefault();
            const form = endorseModal.querySelector('form');
            if (form) form.requestSubmit();
            return;
        }
    }

    if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        switchMainTab('logs');
        openAddModal();
        return;
    }

    if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        fetchAllCloudData();
        return;
    }

    if (!isTyping && e.key === '/') {
        const searchEl = document.getElementById('searchInput');
        if (searchEl && document.getElementById('viewLogs')?.style.display !== 'none') {
            e.preventDefault();
            searchEl.focus();
            searchEl.select();
        }
        return;
    }

    if (e.altKey && !isTyping) {
        const tabMap = {
            '1': 'logs',
            '2': 'accomplishment',
            '3': 'reports',
            '4': 'workflow',
            '5': 'clipboard',
            '6': 'workday'
        };
        if (tabMap[e.key]) {
            e.preventDefault();
            switchMainTab(tabMap[e.key]);
        }
    }
});


// ============================================================
// PORTABLE SEARCH BAR (Always-On-Top PiP / Pop-out + Ctrl+K)
// ============================================================
let portableSearchWinRef = null;

function searchTicketsForPortableBar(query, statusFilter) {
    const q = String(query || '').trim().toLowerCase();
    const st = String(statusFilter || '').trim().toLowerCase();
    const tickets = Array.isArray(AppState.tickets) ? AppState.tickets : [];
    const results = [];
    for (let i = 0; i < tickets.length; i++) {
        const t = tickets[i];
        if (st && String(t.status || '').trim().toLowerCase() !== st) continue;
        if (q) {
            const matched =
                (t.referralNo && String(t.referralNo).toLowerCase().includes(q)) ||
                (t.complainantName && String(t.complainantName).toLowerCase().includes(q)) ||
                (t.category && String(t.category).toLowerCase().includes(q)) ||
                (t.platform && String(t.platform).toLowerCase().includes(q)) ||
                (t.status && String(t.status).toLowerCase().includes(q)) ||
                (t.dateReceived && String(t.dateReceived).toLowerCase().includes(q)) ||
                (t.ticketDetails && String(t.ticketDetails).toLowerCase().includes(q)) ||
                (t.responseDetails && String(t.responseDetails).toLowerCase().includes(q)) ||
                (t.remarks && String(t.remarks).toLowerCase().includes(q)) ||
                (t.adminNo && String(t.adminNo).toLowerCase().includes(q)) ||
                (t.extraData && Object.values(t.extraData).some(v => String(v).toLowerCase().includes(q)));
            if (!matched) continue;
        }
        results.push({ ticket: t, origIndex: i });
        if (results.length >= 40) break;
    }
    return results;
}

function copyTextInPortableDoc(doc, text, btnEl) {
    const val = String(text || '');
    if (!val) return;
    const flash = () => {
        if (!btnEl) return;
        const orig = btnEl.textContent;
        btnEl.textContent = '✓ Copied';
        setTimeout(() => { btnEl.textContent = orig; }, 1200);
    };
    const win = doc.defaultView || window;
    if (win.navigator && win.navigator.clipboard && win.navigator.clipboard.writeText) {
        win.navigator.clipboard.writeText(val).then(flash).catch(() => {
            fallbackCopyPortable(doc, val);
            flash();
        });
    } else {
        fallbackCopyPortable(doc, val);
        flash();
    }
}

function fallbackCopyPortable(doc, val) {
    const ta = doc.createElement('textarea');
    ta.value = val;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    doc.body.appendChild(ta);
    ta.select();
    try { doc.execCommand('copy'); } catch (e) {}
    ta.remove();
}

function renderPortableSearchListInto(containerEl, doc, query, statusFilter, onOpenCallback) {
    if (!containerEl) return;
    const matches = searchTicketsForPortableBar(query, statusFilter);
    const totalCount = Array.isArray(AppState.tickets) ? AppState.tickets.length : 0;
    const countEl = doc.getElementById('portableSearchCount');
    if (countEl) countEl.textContent = `${matches.length} shown / ${totalCount} logs`;

    if (matches.length === 0) {
        containerEl.innerHTML = `<div class="ps-empty">No matching logs found. Try another keyword, ticket #, name, or category.</div>`;
        return;
    }

    containerEl.innerHTML = '';
    matches.forEach(({ ticket: t, origIndex }) => {
        const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
        const card = doc.createElement('div');
        card.className = 'ps-card';

        const topRow = doc.createElement('div');
        topRow.className = 'ps-row';

        const leftInfo = doc.createElement('div');
        leftInfo.className = 'ps-left';
        const refSpan = doc.createElement('span');
        refSpan.className = 'ps-ref';
        refSpan.textContent = t.referralNo || '(No Ticket #)';
        const badge = doc.createElement('span');
        badge.className = isClosed ? 'ps-badge ps-closed' : 'ps-badge ps-pending';
        badge.textContent = t.status || 'Pending';
        const platSpan = doc.createElement('span');
        platSpan.className = 'ps-meta';
        platSpan.textContent = `${t.platform || ''} • ${formatCleanDate(t.dateReceived) || ''}`;
        leftInfo.appendChild(refSpan);
        leftInfo.appendChild(badge);
        leftInfo.appendChild(platSpan);

        const actions = doc.createElement('div');
        actions.className = 'ps-actions';

        if (t.referralNo) {
            const copyNumBtn = doc.createElement('button');
            copyNumBtn.type = 'button';
            copyNumBtn.className = 'ps-btn';
            copyNumBtn.textContent = '📋 Copy #';
            copyNumBtn.onclick = () => copyTextInPortableDoc(doc, t.referralNo, copyNumBtn);
            actions.appendChild(copyNumBtn);
        }
        if (t.responseDetails) {
            const copyRepBtn = doc.createElement('button');
            copyRepBtn.type = 'button';
            copyRepBtn.className = 'ps-btn';
            copyRepBtn.textContent = '💬 Copy Reply';
            copyRepBtn.onclick = () => copyTextInPortableDoc(doc, t.responseDetails, copyRepBtn);
            actions.appendChild(copyRepBtn);
        }
        const openBtn = doc.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'ps-btn ps-btn-primary';
        openBtn.textContent = '👁️ Open';
        openBtn.onclick = () => {
            try { window.focus(); } catch (e) {}
            if (typeof switchMainTab === 'function') switchMainTab('logs');
            if (typeof viewTicketDetails === 'function') openViewTicketModal(origIndex);
            if (typeof onOpenCallback === 'function') onOpenCallback();
        };
        actions.appendChild(openBtn);

        topRow.appendChild(leftInfo);
        topRow.appendChild(actions);
        card.appendChild(topRow);

        const subLine = doc.createElement('div');
        subLine.className = 'ps-sub';
        subLine.textContent = `${t.complainantName || 'Unknown'} — ${t.category || 'Uncategorized'}${t.adminNo ? ' • ' + t.adminNo : ''}`;
        card.appendChild(subLine);

        const detailText = String(t.responseDetails || t.ticketDetails || '').trim();
        if (detailText) {
            const detLine = doc.createElement('div');
            detLine.className = 'ps-detail';
            detLine.textContent = detailText.length > 180 ? detailText.slice(0, 180) + '…' : detailText;
            card.appendChild(detLine);
        }

        containerEl.appendChild(card);
    });
}

async function openPortableSearchWindow() {
    if (portableSearchWinRef && !portableSearchWinRef.closed) {
        try { portableSearchWinRef.focus(); } catch (e) {}
        return;
    }

    let win = null;
    let isPiP = false;
    if (window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function') {
        try {
            win = await window.documentPictureInPicture.requestWindow({ width: 480, height: 560 });
            isPiP = true;
        } catch (e) {
            win = null;
        }
    }

    if (!win) {
        win = window.open('', 'LTO_KONEK_PORTABLE_SEARCH', 'width=480,height=580,resizable=yes,scrollbars=yes');
    }

    if (!win) {
        showToast('Popup blocked. Please allow popups or use Ctrl+K for Quick Search.', 'warning');
        return;
    }

    portableSearchWinRef = win;
    const doc = win.document;
    const sysName = (AppState.settings?.preferences?.systemName && !/^(?:LTO\s+)?PAT\/SMT(?:\s+Logs)?(?:\s+System)?$/i.test(AppState.settings.preferences.systemName))
        ? AppState.settings.preferences.systemName
        : 'LTO Central Public Assistance Office';

    doc.open();
    doc.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(sysName)} — Portable Search</title>
<style>
  * { box-sizing: border-box; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
  body { margin: 0; padding: 10px; background: #020617; color: #e2e8f0; display: flex; flex-direction: column; height: 100vh; gap: 8px; }
  .ps-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .ps-title { font-size: 13px; font-weight: 800; color: #38bdf8; }
  .ps-count { font-size: 11px; color: #94a3b8; }
  .ps-controls { display: flex; gap: 6px; }
  .ps-input { flex: 1; background: #0f172a; border: 1px solid #334155; color: #fff; border-radius: 8px; padding: 8px 10px; font-size: 12px; outline: none; }
  .ps-input:focus { border-color: #38bdf8; }
  .ps-select { background: #0f172a; border: 1px solid #334155; color: #e2e8f0; border-radius: 8px; padding: 6px 8px; font-size: 11px; outline: none; }
  .ps-results { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 2px; }
  .ps-card { background: #0f172a; border: 1px solid #1e293b; border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .ps-card:hover { border-color: #334155; }
  .ps-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
  .ps-left { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .ps-ref { font-family: ui-monospace, monospace; font-weight: 800; font-size: 12px; color: #fff; }
  .ps-badge { font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 999px; }
  .ps-closed { background: rgba(16, 185, 129, 0.18); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.35); }
  .ps-pending { background: rgba(245, 158, 11, 0.18); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.35); }
  .ps-meta { font-size: 10px; color: #94a3b8; }
  .ps-sub { font-size: 11px; font-weight: 600; color: #cbd5e1; }
  .ps-detail { font-size: 11px; color: #94a3b8; line-height: 1.35; }
  .ps-actions { display: flex; align-items: center; gap: 4px; }
  .ps-btn { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 6px; padding: 3px 7px; font-size: 10px; font-weight: 700; cursor: pointer; }
  .ps-btn:hover { background: #334155; }
  .ps-btn-primary { background: #0284c7; border-color: #0ea5e9; color: #fff; }
  .ps-btn-primary:hover { background: #0ea5e9; }
  .ps-empty { text-align: center; padding: 28px 12px; color: #64748b; font-size: 12px; }
</style>
</head>
<body>
  <div class="ps-header">
    <div>
      <div class="ps-title">📌 ${escapeHtml(sysName)} — Portable Search ${isPiP ? '(Always on Top)' : ''}</div>
      <div id="portableSearchCount" class="ps-count"></div>
    </div>
    <div style="display:flex;gap:6px;align-items:center;">
      <button type="button" id="portableSyncBtn" class="ps-btn">🔄 Sync</button>
      <button type="button" id="portableCloseBtn" class="ps-btn" title="Close Portable Search">✕</button>
    </div>
  </div>
  <div class="ps-controls">
    <input type="text" id="portableSearchInput" class="ps-input" placeholder="Search ticket #, name, category, details, reply..." autofocus />
    <select id="portableStatusSelect" class="ps-select">
      <option value="">All</option>
      <option value="Pending">Pending</option>
      <option value="Closed">Closed</option>
    </select>
  </div>
  <div id="portableSearchResults" class="ps-results"></div>
</body>
</html>`);
    doc.close();

    const inp = doc.getElementById('portableSearchInput');
    const sel = doc.getElementById('portableStatusSelect');
    const list = doc.getElementById('portableSearchResults');
    const syncBtn = doc.getElementById('portableSyncBtn');

    const refresh = () => renderPortableSearchListInto(list, doc, inp?.value || '', sel?.value || '');
    if (inp) {
        inp.addEventListener('input', refresh);
        setTimeout(() => { try { inp.focus(); } catch (e) {} }, 80);
    }
    if (sel) sel.addEventListener('change', refresh);
    const closeBtn = doc.getElementById('portableCloseBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            lastPortableSearchClosedAt = Date.now();
            try { win.close(); } catch (e) {}
        });
    }
    try {
        win.addEventListener('pagehide', () => { lastPortableSearchClosedAt = Date.now(); });
    } catch (e) {}
    if (syncBtn) {
        syncBtn.addEventListener('click', async () => {
            syncBtn.textContent = '⏳ Syncing...';
            try {
                if (typeof fetchAllCloudData === 'function') await fetchAllCloudData();
            } catch (e) {}
            syncBtn.textContent = '🔄 Sync';
            refresh();
        });
    }
    refresh();
}

function openQuickSearchModal() {
    const modal = document.getElementById('quickSearchModal');
    if (!modal) return;
    modal.classList.add('active');
    renderQuickSearchModalResults();
    const inp = document.getElementById('quickSearchModalInput');
    if (inp) setTimeout(() => inp.focus(), 40);
}

function closeQuickSearchModal() {
    lastPortableSearchClosedAt = Date.now();
    const modal = document.getElementById('quickSearchModal');
    if (modal) modal.classList.remove('active');
}

function renderQuickSearchModalResults() {
    const list = document.getElementById('quickSearchModalResults');
    const q = document.getElementById('quickSearchModalInput')?.value || '';
    const st = document.getElementById('quickSearchModalStatus')?.value || '';
    if (!list) return;
    const matches = searchTicketsForPortableBar(q, st);
    if (matches.length === 0) {
        list.innerHTML = `<div class="text-center py-8 text-slate-400 text-xs">No matching logs found.</div>`;
        return;
    }
    list.innerHTML = matches.map(({ ticket: t, origIndex }) => {
        const isClosed = String(t.status || '').trim().toLowerCase() === 'closed';
        const snippet = String(t.responseDetails || t.ticketDetails || '').trim();
        return `<div class="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono font-extrabold text-white text-xs">${escapeHtml(t.referralNo || '(No Ticket #)')}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isClosed ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50' : 'bg-amber-950 text-amber-300 border border-amber-700/50'}">${escapeHtml(t.status || 'Pending')}</span>
                    <span class="text-[11px] text-slate-400">${escapeHtml(t.platform || '')} • ${escapeHtml(formatCleanDate(t.dateReceived) || '')}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    ${t.referralNo ? `<button type="button" onclick="copyTextInPortableDoc(document, '${escapeHtml(String(t.referralNo)).replace(/'/g, "\\'")}', this)" class="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-bold cursor-pointer">📋 Copy #</button>` : ''}
                    <button type="button" onclick="closeQuickSearchModal(); switchMainTab('logs'); openViewTicketModal(${origIndex});" class="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-[10px] font-bold cursor-pointer">👁️ Open</button>
                </div>
            </div>
            <div class="text-[11px] font-semibold text-slate-300">${escapeHtml(t.complainantName || 'Unknown')} — ${escapeHtml(t.category || 'Uncategorized')}</div>
            ${snippet ? `<div class="text-[11px] text-slate-400 line-clamp-2">${escapeHtml(snippet)}</div>` : ''}
        </div>`;
    }).join('');
}

document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        openQuickSearchModal();
    }
});


async function exportReportToPdfDirect(btnEl) {
    if (!canUserGenerateReports()) return;
    const docEl = document.getElementById("printableReportDocument");
    if (!docEl || !docEl.innerHTML.trim()) generateReport();

    if (typeof window.html2canvas !== "function" || !window.jspdf || !window.jspdf.jsPDF) {
        showToast("PDF library not loaded yet. Using browser Print dialog instead.", "warning");
        printReportDocument();
        return;
    }

    const origText = btnEl ? btnEl.textContent : "";
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = "⏳ Generating PDF...";
    }

    try {
        const paper = getSelectedReportPaperSize();
        const dimsIn = {
            letter: { w: 8.5, h: 11 },
            long: { w: 8.5, h: 13 },
            legal: { w: 8.5, h: 14 },
            a4: { w: 8.27, h: 11.69 },
            a3: { w: 11.69, h: 16.54 }
        }[paper] || { w: 8.5, h: 11 };

        // Clone into an offscreen clean light container so each logical page renders sharply
        var host = document.createElement("div");
        host.style.position = "fixed";
        host.style.left = "-99999px";
        host.style.top = "0";
        host.style.width = "1280px";
        host.style.background = "#ffffff";
        host.style.padding = "0";
        host.style.zIndex = "-1";
        document.body.appendChild(host);

        const cloned = docEl.cloneNode(true);
        host.appendChild(cloned);
        try { autoFitReportPagesForPrint(cloned); } catch (e) {}

        // Collect each separate .report-a4-page in exact reading order
        const pageElements = Array.from(cloned.children).filter(child =>
            child.classList.contains("report-a4-page") ||
            child.classList.contains("report-landscape-page") ||
            child.classList.contains("report-portal-endorse-pack")
        );

        const { jsPDF } = window.jspdf;
        let pdf = null;

        for (let i = 0; i < pageElements.length; i++) {
            const el = pageElements[i];
            const isLandscape = el.classList.contains("report-landscape-page");
            const orientation = isLandscape ? "l" : "p";
            const pageW = isLandscape ? dimsIn.h : dimsIn.w;
            const pageH = isLandscape ? dimsIn.w : dimsIn.h;

            // Ensure pure white background & centered layout during capture
            const prevBg = el.style.background;
            const prevZoom = el.style.zoom;
            el.style.background = "#ffffff";
            el.style.zoom = "1";
            let captureWidth = 840;
            if (isLandscape) {
                el.style.width = "1180px";
                el.style.maxWidth = "1180px";
                const tbl = el.querySelector(".report-summary-table");
                const neededW = Math.max(1180, tbl ? (tbl.scrollWidth + 44) : 1180);
                el.style.width = neededW + "px";
                el.style.maxWidth = neededW + "px";
                host.style.width = Math.max(1280, neededW + 40) + "px";
                captureWidth = neededW;
            } else {
                el.style.width = "840px";
                el.style.maxWidth = "840px";
                host.style.width = "1280px";
            }

            const elH = Math.max(400, el.scrollHeight || 1000);
            const maxCanvasPixels = 14000000;
            let safeScale = 3;
            if ((captureWidth * safeScale) * (elH * safeScale) > maxCanvasPixels) {
                safeScale = Math.max(2, Math.floor(Math.sqrt(maxCanvasPixels / (captureWidth * elH)) * 10) / 10);
            }
            const h2cOpts = (sc) => ({
                scale: sc,
                useCORS: true,
                backgroundColor: "#ffffff",
                width: captureWidth,
                windowWidth: Math.max(1280, captureWidth + 40),
                onclone: (clonedDoc) => {
                    const styleTag = clonedDoc.createElement('style');
                    styleTag.textContent = '* { font-family: Arial, Helvetica, sans-serif !important; letter-spacing: 0.25px !important; word-spacing: 1.8px !important; font-kerning: none !important; font-variant-ligatures: none !important; text-rendering: auto !important; } .report-summary-table th, .report-summary-table td { vertical-align: middle !important; line-height: 1.35 !important; padding: 6px 10px !important; } .region-matrix-table th { vertical-align: middle !important; line-height: 1.15 !important; padding-top: 2px !important; padding-bottom: 8px !important; } .region-matrix-table td { vertical-align: middle !important; line-height: 1.15 !important; padding-top: 2px !important; padding-bottom: 7px !important; } .region-matrix-page-pill { display: inline-block !important; line-height: 1.1 !important; padding: 2px 8px 7px 8px !important; }';
                    clonedDoc.head.appendChild(styleTag);
                },
                logging: false
            });
            let canvas = await window.html2canvas(el, h2cOpts(safeScale));
            if (!canvas || !canvas.width || !canvas.height) {
                canvas = await window.html2canvas(el, h2cOpts(2));
            }

            el.style.background = prevBg;
            el.style.zoom = prevZoom;

            if (!pdf) {
                pdf = new jsPDF({ orientation, unit: "in", format: [pageW, pageH] });
            } else {
                pdf.addPage([pageW, pageH], orientation);
            }

            const marginIn = isLandscape ? 0.3 : 0.35;
            const availW = pageW - marginIn * 2;
            const availH = pageH - marginIn * 2;
            const imgRatio = canvas.width / canvas.height;
            let drawW = availW;
            let drawH = drawW / imgRatio;
            if (drawH > availH) {
                drawH = availH;
                drawW = drawH * imgRatio;
            }
            const x = (pageW - drawW) / 2;
            const y = marginIn;
            const imgData = canvas.toDataURL("image/png");
            pdf.addImage(imgData, "PNG", x, y, drawW, drawH, undefined, "FAST");
        }

        host.remove();

        if (pdf) {
            const rawStart = document.getElementById("repStartDate")?.value || "report";
            const rawEnd = document.getElementById("repEndDate")?.value || "";
            const fname = `LTO_Konek_Report_${rawStart.replace(/[^\w-]+/g, "_")}${rawEnd ? "_to_" + rawEnd.replace(/[^\w-]+/g, "_") : ""}.pdf`;
            pdf.save(fname);
            showToast("Print-ready PDF downloaded!", "success");
        }
    } catch (err) {
        console.error("PDF export failed:", err);
        showToast("Could not generate PDF directly. Opening Print dialog instead.", "warning");
        printReportDocument();
    } finally {
        try { if (typeof host !== "undefined" && host && host.parentNode) host.remove(); } catch (e) {}
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.textContent = origText;
        }
    }
}

async function exportEndorsementToPdfDirect(btnEl) {
    const modal = document.getElementById("endorsePreviewModal");
    const sourceMode = modal?.dataset?.previewSource || "endorse";
    if (sourceMode === "report") {
        return exportReportToPdfDirect(btnEl);
    }

    const printArea = document.getElementById("endorseLetterPrintArea");
    if (!printArea || !printArea.innerHTML.trim()) {
        showToast("No endorsement letter content to download.", "warning");
        return;
    }

    if (typeof window.html2canvas !== "function" || !window.jspdf || !window.jspdf.jsPDF) {
        showToast("PDF library not loaded yet. Using browser Print dialog instead.", "warning");
        printEndorsementLetter();
        return;
    }

    const origText = btnEl ? btnEl.textContent : "";
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = "⏳ Generating PDF...";
    }

    try {
        const paper = document.getElementById("previewPaperSize")?.value || "letter";
        const dimsIn = {
            letter: { w: 8.5, h: 11 },
            long: { w: 8.5, h: 13 },
            legal: { w: 8.5, h: 14 },
            a4: { w: 8.27, h: 11.69 },
            a3: { w: 11.69, h: 16.54 }
        }[paper] || { w: 8.5, h: 11 };

        const host = document.createElement("div");
        host.style.position = "fixed";
        host.style.left = "-99999px";
        host.style.top = "0";
        host.style.width = "1280px";
        host.style.background = "#ffffff";
        host.style.padding = "0";
        host.style.zIndex = "-1";
        document.body.appendChild(host);

        const cloned = printArea.cloneNode(true);
        host.appendChild(cloned);

        const pageElements = Array.from(cloned.children).filter(el => el.nodeType === 1);
        const targets = pageElements.length > 0 ? pageElements : [cloned];

        const { jsPDF } = window.jspdf;
        let pdf = null;

        for (let i = 0; i < targets.length; i++) {
            const el = targets[i];
            const prevBg = el.style.background;
            const prevZoom = el.style.zoom;
            el.style.background = "#ffffff";
            el.style.zoom = "1";
            el.style.width = "840px";
            el.style.maxWidth = "840px";
            el.style.boxShadow = "none";

            const canvas = await window.html2canvas(el, {
                scale: 2,
                useCORS: true,
                backgroundColor: "#ffffff",
                onclone: (clonedDoc) => {
                    const styleTag = clonedDoc.createElement('style');
                    styleTag.textContent = '* { font-family: Arial, Helvetica, sans-serif !important; letter-spacing: 0.25px !important; word-spacing: 1.8px !important; font-kerning: none !important; font-variant-ligatures: none !important; text-rendering: auto !important; }';
                    clonedDoc.head.appendChild(styleTag);
                },
                logging: false
            });

            el.style.background = prevBg;
            el.style.zoom = prevZoom;

            if (!pdf) {
                pdf = new jsPDF({ orientation: "p", unit: "in", format: [dimsIn.w, dimsIn.h] });
            } else {
                pdf.addPage([dimsIn.w, dimsIn.h], "p");
            }

            const marginIn = 0.35;
            const availW = dimsIn.w - marginIn * 2;
            const availH = dimsIn.h - marginIn * 2;
            const imgRatio = canvas.width / canvas.height;
            let drawW = availW;
            let drawH = drawW / imgRatio;
            if (drawH > availH) {
                drawH = availH;
                drawW = drawH * imgRatio;
            }
            const x = (dimsIn.w - drawW) / 2;
            const y = marginIn;
            pdf.addImage(canvas.toDataURL("image/png"), "PNG", x, y, drawW, drawH, undefined, "FAST");
        }

        host.remove();

        if (pdf) {
            const refNo = String(lastGeneratedEndorseData?.ticketRefNo || activeEndorseTicket?.referralNo || "Letter").replace(/[^\w-]+/g, "_");
            pdf.save(`Endorsement_Letter_${refNo}.pdf`);
            showToast("Endorsement Letter PDF downloaded!");
        }
    } catch (err) {
        console.error("Endorsement PDF export failed:", err);
        showToast("Could not generate PDF directly. Opening Print dialog instead.", "warning");
        printEndorsementLetter();
    } finally {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.textContent = origText;
        }
    }
}
