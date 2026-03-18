import { FormEvent, useMemo, useState } from "react";

type Role = "admin" | "project_manager" | "finance" | "architect";
type AppointmentStage = "Requested" | "Reviewed" | "Quoted" | "Scheduled" | "In Progress" | "Completed";
type PageKey = "dashboard" | "services" | "projects" | "clients" | "terms" | "messages" | "appointments" | "payments" | "account_settings" | "profile";

type Account = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  active: boolean;
  phone: string;
  avatar: string;
};

type ServiceItem = { id: number; title: string; details: string; active: boolean };
type ProjectItem = { id: number; title: string; client: string; location: string; status: string };
type ClientItem = { id: number; name: string; sector: string; active: boolean };
type TermItem = { id: number; clause: string };
type MessageItem = { id: number; sender: string; email: string; body: string; status: "New" | "Responded"; response: string };
type AppointmentItem = { id: number; client: string; service: string; date: string; time: string; stage: AppointmentStage; response: string };
type PaymentItem = { id: number; project: string; amount: number; method: string; status: "Pending" | "Received"; date: string; reference: string };

const stageFlow: AppointmentStage[] = ["Requested", "Reviewed", "Quoted", "Scheduled", "In Progress", "Completed"];

const roleLabels: Record<Role, string> = {
  admin: "Admin",
  project_manager: "Project Manager",
  finance: "Finance",
  architect: "Architect"
};

const initialAccounts: Account[] = [
  {
    id: 1,
    name: "System Administrator",
    email: "admin@florencearch.co.ke",
    password: "Admin@123",
    role: "admin",
    active: true,
    phone: "+254700100100",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200"
  },
  {
    id: 2,
    name: "Project Operations",
    email: "pm@florencearch.co.ke",
    password: "Pm@123",
    role: "project_manager",
    active: true,
    phone: "+254700200200",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200"
  },
  {
    id: 3,
    name: "Finance Officer",
    email: "finance@florencearch.co.ke",
    password: "Finance@123",
    role: "finance",
    active: true,
    phone: "+254700300300",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200"
  },
  {
    id: 4,
    name: "Design Lead",
    email: "architect@florencearch.co.ke",
    password: "Architect@123",
    role: "architect",
    active: true,
    phone: "+254700400400",
    avatar: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=200"
  }
];

const initialServices: ServiceItem[] = [
  { id: 1, title: "Architectural Design", details: "Concept development, schematics, and approvals.", active: true },
  { id: 2, title: "Interior Design", details: "Layout planning, finishes, and material selection.", active: true },
  { id: 3, title: "Site Supervision", details: "Quality checks and on-site compliance monitoring.", active: true }
];

const initialProjects: ProjectItem[] = [
  { id: 1, title: "Westlands Commercial Center", client: "Mara Holdings", location: "Nairobi", status: "Completed" },
  { id: 2, title: "Kisumu Lake Residences", client: "Sunset Residences", location: "Kisumu", status: "In Delivery" }
];

const initialClients: ClientItem[] = [
  { id: 1, name: "Mara Holdings", sector: "Commercial", active: true },
  { id: 2, name: "BluePeak Hospitals", sector: "Healthcare", active: true }
];

const initialTerms: TermItem[] = [
  { id: 1, clause: "Design concepts remain company IP until payment milestones are complete." },
  { id: 2, clause: "Scope changes require approved written variation forms." }
];

const initialMessages: MessageItem[] = [
  {
    id: 1,
    sender: "John Kamau",
    email: "john@example.com",
    body: "Need proposal for mixed-use building in Ruaka.",
    status: "New",
    response: ""
  }
];

const initialAppointments: AppointmentItem[] = [
  { id: 1, client: "BluePeak Hospitals", service: "Site Visit", date: "2026-03-20", time: "10:00", stage: "Requested", response: "" }
];

const initialPayments: PaymentItem[] = [
  { id: 1, project: "Westlands Commercial Center", amount: 350000, method: "Bank Transfer", status: "Received", date: "2026-03-12", reference: "BNK-90921" },
  { id: 2, project: "Kisumu Lake Residences", amount: 120000, method: "M-Pesa", status: "Pending", date: "2026-03-16", reference: "MP-72103" }
];

function nextId<T extends { id: number }>(items: T[]): number {
  return items.length === 0 ? 1 : Math.max(...items.map((item) => item.id)) + 1;
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [clients, setClients] = useState<ClientItem[]>(initialClients);
  const [terms, setTerms] = useState<TermItem[]>(initialTerms);
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [appointments, setAppointments] = useState<AppointmentItem[]>(initialAppointments);
  const [payments, setPayments] = useState<PaymentItem[]>(initialPayments);

  const [currentUser, setCurrentUser] = useState<Account | null>(null);
  const [activePage, setActivePage] = useState<PageKey>("dashboard");
  const [usageCount, setUsageCount] = useState<number>(0);
  const [history, setHistory] = useState<string[]>([]);
  const [loginError, setLoginError] = useState("");
  const [feedback, setFeedback] = useState("");

  function logAction(action: string) {
    setUsageCount((count: number) => count + 1);
    setHistory((items: string[]) => [`${new Date().toLocaleTimeString()} - ${action}`, ...items].slice(0, 60));
  }

  const isAdmin = currentUser?.role === "admin";
  const canManageCore = currentUser?.role === "admin" || currentUser?.role === "project_manager";
  const canManageAppointments = currentUser?.role === "admin" || currentUser?.role === "project_manager";
  const canManagePayments = currentUser?.role === "admin" || currentUser?.role === "finance";

  const navItems = useMemo(() => {
    if (!currentUser) return [];

    const base: Array<{ key: PageKey; label: string; visible: boolean }> = [
      { key: "dashboard", label: "Dashboard", visible: true },
      { key: "services", label: "Services", visible: true },
      { key: "projects", label: "Projects", visible: true },
      { key: "clients", label: "Clients", visible: true },
      { key: "terms", label: "Terms", visible: true },
      { key: "messages", label: "Messages", visible: true },
      { key: "appointments", label: "Appointments", visible: true },
      { key: "payments", label: "Payments", visible: currentUser.role !== "architect" },
      { key: "account_settings", label: "Account Settings", visible: isAdmin },
      { key: "profile", label: "My Profile", visible: true }
    ];

    return base.filter((item) => item.visible);
  }, [currentUser, isAdmin]);

  function navigate(page: PageKey) {
    setActivePage(page);
    setFeedback("");
    logAction(`Opened ${page}`);
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "").trim();
    const account = accounts.find((item) => item.email.toLowerCase() === email && item.password === password && item.active);

    if (!account) {
      setLoginError("Invalid credentials or account deactivated. Contact administrator.");
      return;
    }

    setCurrentUser(account);
    setActivePage("dashboard");
    setUsageCount(1);
    setHistory([`${new Date().toLocaleTimeString()} - Logged in as ${roleLabels[account.role]}`]);
    setLoginError("");
  }

  function handleLogout() {
    setCurrentUser(null);
    setActivePage("dashboard");
    setUsageCount(0);
    setHistory([]);
    setFeedback("");
  }

  function addUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAdmin) return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim().toLowerCase();

    if (accounts.some((item) => item.email.toLowerCase() === email)) {
      setFeedback("User with this email already exists.");
      return;
    }

    const newUser: Account = {
      id: nextId(accounts),
      name: String(form.get("name") || ""),
      email,
      password: String(form.get("password") || ""),
      role: String(form.get("role") || "architect") as Role,
      active: true,
      phone: String(form.get("phone") || ""),
      avatar: String(form.get("avatar") || "")
    };

    setAccounts((items) => [...items, newUser]);
    setFeedback("User account created by admin.");
    logAction(`Added user ${newUser.email}`);
    event.currentTarget.reset();
  }

  function updateUser(userId: number) {
    if (!isAdmin) return;
    const name = window.prompt("Enter updated full name:");
    if (!name) return;

    setAccounts((items) => items.map((item) => (item.id === userId ? { ...item, name } : item)));
    setFeedback("User details updated.");
    logAction(`Updated user ${userId}`);
  }

  function toggleUserActive(userId: number) {
    if (!isAdmin) return;
    setAccounts((items) => items.map((item) => (item.id === userId ? { ...item, active: !item.active } : item)));
    setFeedback("User activation state changed.");
    logAction(`Changed activation for user ${userId}`);
  }

  function deleteUser(userId: number) {
    if (!isAdmin) return;
    if (currentUser?.id === userId) {
      setFeedback("Admin cannot delete currently logged-in account.");
      return;
    }
    setAccounts((items) => items.filter((item) => item.id !== userId));
    setFeedback("User deleted by admin.");
    logAction(`Deleted user ${userId}`);
  }

  function addService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManageCore) return;
    const form = new FormData(event.currentTarget);
    const service: ServiceItem = {
      id: nextId(services),
      title: String(form.get("title") || ""),
      details: String(form.get("details") || ""),
      active: true
    };
    setServices((items) => [...items, service]);
    setFeedback("Service added.");
    logAction("Added service");
    event.currentTarget.reset();
  }

  function updateService(id: number) {
    if (!canManageCore) return;
    const title = window.prompt("Update service title:");
    if (!title) return;
    setServices((items) => items.map((item) => (item.id === id ? { ...item, title } : item)));
    setFeedback("Service updated.");
    logAction("Updated service");
  }

  function removeService(id: number) {
    if (!canManageCore) return;
    setServices((items) => items.filter((item) => item.id !== id));
    setFeedback("Service deleted.");
    logAction("Deleted service");
  }

  function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManageCore) return;
    const form = new FormData(event.currentTarget);
    const project: ProjectItem = {
      id: nextId(projects),
      title: String(form.get("title") || ""),
      client: String(form.get("client") || ""),
      location: String(form.get("location") || ""),
      status: String(form.get("status") || "Concept")
    };
    setProjects((items) => [...items, project]);
    setFeedback("Project added.");
    logAction("Added project");
    event.currentTarget.reset();
  }

  function updateProject(id: number) {
    if (!canManageCore) return;
    const status = window.prompt("Update project status:");
    if (!status) return;
    setProjects((items) => items.map((item) => (item.id === id ? { ...item, status } : item)));
    setFeedback("Project updated.");
    logAction("Updated project");
  }

  function removeProject(id: number) {
    if (!canManageCore) return;
    setProjects((items) => items.filter((item) => item.id !== id));
    setFeedback("Project deleted.");
    logAction("Deleted project");
  }

  function addClient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManageCore) return;
    const form = new FormData(event.currentTarget);
    const client: ClientItem = {
      id: nextId(clients),
      name: String(form.get("name") || ""),
      sector: String(form.get("sector") || ""),
      active: true
    };
    setClients((items) => [...items, client]);
    setFeedback("Client added.");
    logAction("Added client");
    event.currentTarget.reset();
  }

  function updateClient(id: number) {
    if (!canManageCore) return;
    const sector = window.prompt("Update client sector:");
    if (!sector) return;
    setClients((items) => items.map((item) => (item.id === id ? { ...item, sector } : item)));
    setFeedback("Client updated.");
    logAction("Updated client");
  }

  function removeClient(id: number) {
    if (!canManageCore) return;
    setClients((items) => items.filter((item) => item.id !== id));
    setFeedback("Client removed.");
    logAction("Deleted client");
  }

  function addTerm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManageCore) return;
    const form = new FormData(event.currentTarget);
    const term: TermItem = { id: nextId(terms), clause: String(form.get("clause") || "") };
    setTerms((items) => [...items, term]);
    setFeedback("Term added.");
    logAction("Added term");
    event.currentTarget.reset();
  }

  function updateTerm(id: number) {
    if (!canManageCore) return;
    const clause = window.prompt("Update term clause:");
    if (!clause) return;
    setTerms((items) => items.map((item) => (item.id === id ? { ...item, clause } : item)));
    setFeedback("Term updated.");
    logAction("Updated term");
  }

  function removeTerm(id: number) {
    if (!canManageCore) return;
    setTerms((items) => items.filter((item) => item.id !== id));
    setFeedback("Term deleted.");
    logAction("Deleted term");
  }

  function addMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message: MessageItem = {
      id: nextId(messages),
      sender: String(form.get("sender") || ""),
      email: String(form.get("email") || ""),
      body: String(form.get("body") || ""),
      status: "New",
      response: ""
    };
    setMessages((items) => [...items, message]);
    setFeedback("Message logged.");
    logAction("Added message");
    event.currentTarget.reset();
  }

  function respondMessage(id: number) {
    if (!canManageCore) return;
    const response = window.prompt("Enter response to this message:");
    if (!response) return;
    setMessages((items) => items.map((item) => (item.id === id ? { ...item, status: "Responded", response } : item)));
    setFeedback("Message responded.");
    logAction("Responded to message");
  }

  function deleteMessage(id: number) {
    if (!canManageCore) return;
    setMessages((items) => items.filter((item) => item.id !== id));
    setFeedback("Message deleted.");
    logAction("Deleted message");
  }

  function addAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const appointment: AppointmentItem = {
      id: nextId(appointments),
      client: String(form.get("client") || ""),
      service: String(form.get("service") || ""),
      date: String(form.get("date") || ""),
      time: String(form.get("time") || ""),
      stage: "Requested",
      response: ""
    };
    setAppointments((items) => [...items, appointment]);
    setFeedback("Appointment submitted and tracking started.");
    logAction("Added appointment");
    event.currentTarget.reset();
  }

  function advanceAppointment(id: number) {
    if (!canManageAppointments) return;
    setAppointments((items) =>
      items.map((item) => {
        if (item.id !== id) return item;
        const index = stageFlow.indexOf(item.stage);
        const next = stageFlow[Math.min(index + 1, stageFlow.length - 1)];
        return { ...item, stage: next };
      })
    );
    setFeedback("Appointment moved to next stage.");
    logAction("Advanced appointment stage");
  }

  function respondAppointment(id: number) {
    if (!canManageAppointments) return;
    const response = window.prompt("Enter appointment response:");
    if (!response) return;
    setAppointments((items) => items.map((item) => (item.id === id ? { ...item, response } : item)));
    setFeedback("Appointment response saved.");
    logAction("Responded to appointment");
  }

  function addPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManagePayments) return;
    const form = new FormData(event.currentTarget);
    const payment: PaymentItem = {
      id: nextId(payments),
      project: String(form.get("project") || ""),
      amount: Number(form.get("amount") || 0),
      method: String(form.get("method") || "M-Pesa"),
      status: "Pending",
      date: String(form.get("date") || ""),
      reference: String(form.get("reference") || "")
    };
    setPayments((items) => [...items, payment]);
    setFeedback("Payment record added.");
    logAction("Added payment record");
    event.currentTarget.reset();
  }

  function togglePaymentStatus(id: number) {
    if (!canManagePayments) return;
    setPayments((items) =>
      items.map((item) =>
        item.id === id ? { ...item, status: item.status === "Pending" ? "Received" : "Pending" } : item
      )
    );
    setFeedback("Payment status updated.");
    logAction("Updated payment status");
  }

  function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "");
    const phone = String(form.get("phone") || "");
    const avatar = String(form.get("avatar") || "");

    setAccounts((items) => items.map((item) => (item.id === currentUser.id ? { ...item, name, phone, avatar } : item)));
    setCurrentUser((user) => (user ? { ...user, name, phone, avatar } : user));
    setFeedback("Profile updated.");
    logAction("Updated profile");
  }

  function removeAvatar() {
    if (!currentUser) return;
    setAccounts((items) => items.map((item) => (item.id === currentUser.id ? { ...item, avatar: "" } : item)));
    setCurrentUser((user) => (user ? { ...user, avatar: "" } : user));
    setFeedback("Profile picture removed.");
    logAction("Removed profile picture");
  }

  const content = useMemo(() => {
    if (!currentUser) return null;

    if (activePage === "dashboard") {
      return (
        <article className="page card reveal">
          <h2>Dashboard</h2>
          <p>Welcome {currentUser.name}. Access is controlled by role permissions.</p>
          <div className="dashboard-grid">
            <div className="stat-card">
              <h3>Role</h3>
              <p>{roleLabels[currentUser.role]}</p>
              <p>{currentUser.active ? "Active account" : "Inactive account"}</p>
            </div>
            <div className="stat-card">
              <h3>Session Usage</h3>
              <p>{usageCount} actions this session</p>
            </div>
            <div className="stat-card wide">
              <h3>Activity Log</h3>
              <ul className="simple-list">
                {history.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
              </ul>
            </div>
          </div>
        </article>
      );
    }

    if (activePage === "services") {
      return (
        <article className="page card reveal">
          <div className="section-row"><h2>Services</h2><span className="muted">{canManageCore ? "Manage enabled" : "View only"}</span></div>
          <div className="stack-list">
            {services.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.title}</strong>
                <p>{item.details}</p>
                <p className="muted">{item.active ? "Active" : "Inactive"}</p>
                {canManageCore ? (
                  <div className="action-row">
                    <button className="btn ghost" onClick={() => updateService(item.id)}>Update</button>
                    <button className="btn ghost" onClick={() => removeService(item.id)}>Delete</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          {canManageCore ? (
            <form className="form-box top-gap" onSubmit={addService}>
              <h3>Add Service</h3>
              <label>Title<input name="title" required /></label>
              <label>Details<textarea name="details" rows={3} required /></label>
              <button className="btn primary" type="submit">Add Service</button>
            </form>
          ) : null}
        </article>
      );
    }

    if (activePage === "projects") {
      return (
        <article className="page card reveal">
          <div className="section-row"><h2>Projects</h2><span className="muted">{canManageCore ? "Manage enabled" : "View only"}</span></div>
          <div className="stack-list">
            {projects.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.title}</strong>
                <p>Client: {item.client}</p>
                <p>Location: {item.location}</p>
                <p>Status: {item.status}</p>
                {canManageCore ? (
                  <div className="action-row">
                    <button className="btn ghost" onClick={() => updateProject(item.id)}>Update</button>
                    <button className="btn ghost" onClick={() => removeProject(item.id)}>Delete</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          {canManageCore ? (
            <form className="form-box top-gap" onSubmit={addProject}>
              <h3>Add Project</h3>
              <label>Project Title<input name="title" required /></label>
              <label>Client<input name="client" required /></label>
              <label>Location<input name="location" required /></label>
              <label>Status<input name="status" required /></label>
              <button className="btn primary" type="submit">Add Project</button>
            </form>
          ) : null}
        </article>
      );
    }

    if (activePage === "clients") {
      return (
        <article className="page card reveal">
          <div className="section-row"><h2>Clients</h2><span className="muted">{canManageCore ? "Manage enabled" : "View only"}</span></div>
          <div className="logo-cloud top-gap">
            {clients.map((item) => (
              <span key={item.id}>{item.name} ({item.sector})</span>
            ))}
          </div>
          {canManageCore ? (
            <>
              <div className="stack-list top-gap">
                {clients.map((item) => (
                  <div key={item.id} className="record-card">
                    <strong>{item.name}</strong>
                    <p>Sector: {item.sector}</p>
                    <div className="action-row">
                      <button className="btn ghost" onClick={() => updateClient(item.id)}>Update</button>
                      <button className="btn ghost" onClick={() => removeClient(item.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              <form className="form-box top-gap" onSubmit={addClient}>
                <h3>Add Client</h3>
                <label>Name<input name="name" required /></label>
                <label>Sector<input name="sector" required /></label>
                <button className="btn primary" type="submit">Add Client</button>
              </form>
            </>
          ) : null}
        </article>
      );
    }

    if (activePage === "terms") {
      return (
        <article className="page card reveal">
          <div className="section-row"><h2>Terms of Service</h2><span className="muted">{canManageCore ? "Manage enabled" : "View only"}</span></div>
          <ul className="simple-list top-gap">
            {terms.map((item) => (
              <li key={item.id}>
                {item.clause}
                {canManageCore ? (
                  <span className="inline-actions">
                    <button className="btn ghost mini" onClick={() => updateTerm(item.id)}>Update</button>
                    <button className="btn ghost mini" onClick={() => removeTerm(item.id)}>Delete</button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          {canManageCore ? (
            <form className="form-box top-gap" onSubmit={addTerm}>
              <h3>Add Term</h3>
              <label>Clause<textarea name="clause" rows={3} required /></label>
              <button className="btn primary" type="submit">Add Clause</button>
            </form>
          ) : null}
        </article>
      );
    }

    if (activePage === "messages") {
      return (
        <article className="page card reveal">
          <h2>Messages</h2>
          <div className="stack-list">
            {messages.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.sender}</strong>
                <p>{item.email}</p>
                <p>{item.body}</p>
                <p>Status: {item.status}</p>
                {item.response ? <p>Response: {item.response}</p> : null}
                {canManageCore ? (
                  <div className="action-row">
                    <button className="btn ghost" onClick={() => respondMessage(item.id)}>Respond</button>
                    <button className="btn ghost" onClick={() => deleteMessage(item.id)}>Delete</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <form className="form-box top-gap" onSubmit={addMessage}>
            <h3>Log Incoming Message</h3>
            <label>Name<input name="sender" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Message<textarea name="body" rows={3} required /></label>
            <button className="btn primary" type="submit">Save Message</button>
          </form>
        </article>
      );
    }

    if (activePage === "appointments") {
      return (
        <article className="page card reveal">
          <div className="section-row"><h2>Appointments</h2><span className="muted">Tracked by stage workflow</span></div>
          <div className="stack-list">
            {appointments.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.client}</strong>
                <p>Service: {item.service}</p>
                <p>Date: {item.date} {item.time}</p>
                <p>Stage: {item.stage}</p>
                {item.response ? <p>Response: {item.response}</p> : null}
                {canManageAppointments ? (
                  <div className="action-row">
                    <button className="btn ghost" onClick={() => advanceAppointment(item.id)}>Next Stage</button>
                    <button className="btn ghost" onClick={() => respondAppointment(item.id)}>Respond</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <form className="form-box top-gap" onSubmit={addAppointment}>
            <h3>Create Appointment</h3>
            <label>Client<input name="client" required /></label>
            <label>Service<input name="service" required /></label>
            <label>Date<input type="date" name="date" required /></label>
            <label>Time<input type="time" name="time" required /></label>
            <button className="btn primary" type="submit">Submit Appointment</button>
          </form>
        </article>
      );
    }

    if (activePage === "payments") {
      return (
        <article className="page card reveal">
          <h2>Payments and History</h2>
          <p>Supported methods: M-Pesa, Bank Transfer, Card, Mobile Wallet, Cash, Cheque.</p>
          <div className="stack-list">
            {payments.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.project}</strong>
                <p>Amount: KES {item.amount.toLocaleString()}</p>
                <p>Method: {item.method}</p>
                <p>Status: {item.status}</p>
                <p>Date: {item.date}</p>
                <p>Ref: {item.reference}</p>
                {canManagePayments ? (
                  <div className="action-row">
                    <button className="btn ghost" onClick={() => togglePaymentStatus(item.id)}>Toggle Status</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          {canManagePayments ? (
            <form className="form-box top-gap" onSubmit={addPayment}>
              <h3>Add Payment Record</h3>
              <label>Project<input name="project" required /></label>
              <label>Amount<input name="amount" type="number" min="1" required /></label>
              <label>
                Method
                <select name="method" required>
                  <option>M-Pesa</option>
                  <option>Bank Transfer</option>
                  <option>Card</option>
                  <option>Mobile Wallet</option>
                  <option>Cash</option>
                  <option>Cheque</option>
                </select>
              </label>
              <label>Date<input type="date" name="date" required /></label>
              <label>Reference<input name="reference" required /></label>
              <button className="btn primary" type="submit">Add Payment</button>
            </form>
          ) : null}
        </article>
      );
    }

    if (activePage === "account_settings") {
      return (
        <article className="page card reveal">
          <h2>Account Settings (Admin)</h2>
          <p>Admin can add, update, deactivate/activate, and delete all user accounts.</p>
          <div className="stack-list">
            {accounts.map((item) => (
              <div key={item.id} className="record-card">
                <strong>{item.name}</strong>
                <p>{item.email}</p>
                <p>Role: {roleLabels[item.role]}</p>
                <p>Status: {item.active ? "Active" : "Deactivated"}</p>
                <div className="action-row">
                  <button className="btn ghost" onClick={() => updateUser(item.id)}>Update</button>
                  <button className="btn ghost" onClick={() => toggleUserActive(item.id)}>{item.active ? "Deactivate" : "Activate"}</button>
                  <button className="btn ghost" onClick={() => deleteUser(item.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
          <form className="form-box top-gap" onSubmit={addUser}>
            <h3>Add User Account</h3>
            <label>Full Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Password<input name="password" required /></label>
            <label>
              Role
              <select name="role" required>
                <option value="architect">Architect</option>
                <option value="project_manager">Project Manager</option>
                <option value="finance">Finance</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label>Phone<input name="phone" required /></label>
            <label>Avatar URL<input name="avatar" /></label>
            <button className="btn primary" type="submit">Create User</button>
          </form>
        </article>
      );
    }

    return (
      <article className="page card reveal">
        <h2>My Profile</h2>
        <div className="profile-wrap">
          <img
            className="profile-pic"
            src={currentUser.avatar || "https://via.placeholder.com/120?text=User"}
            alt="Profile"
          />
          <div>
            <p><strong>{currentUser.name}</strong></p>
            <p>{currentUser.email}</p>
            <p>{currentUser.phone}</p>
          </div>
        </div>
        <form className="form-box top-gap" onSubmit={updateProfile}>
          <h3>Update Profile</h3>
          <label>Name<input name="name" defaultValue={currentUser.name} required /></label>
          <label>Phone<input name="phone" defaultValue={currentUser.phone} required /></label>
          <label>Profile Picture URL<input name="avatar" defaultValue={currentUser.avatar} /></label>
          <div className="action-row">
            <button className="btn primary" type="submit">Save Profile</button>
            <button className="btn ghost" type="button" onClick={removeAvatar}>Delete Profile Picture</button>
          </div>
        </form>
      </article>
    );
  }, [
    accounts,
    activePage,
    appointments,
    canManageAppointments,
    canManageCore,
    canManagePayments,
    clients,
    currentUser,
    history,
    isAdmin,
    messages,
    payments,
    projects,
    services,
    terms,
    usageCount
  ]);

  if (!currentUser) {
    return (
      <>
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />
        <div className="bg-grid" />
        <main className="auth-screen">
          <section className="auth-card card reveal">
            <div className="brand-wrap">
              <div className="brand-badge">FLR</div>
              <div>
                <h1>Welcome to FLORENCE Architecture Portal</h1>
                <p>Restricted login for admin and approved system users.</p>
              </div>
            </div>
            <form className="form-box" onSubmit={handleLogin}>
              <label>Email<input type="email" name="email" required /></label>
              <label>Password<input type="password" name="password" required /></label>
              <button className="btn primary" type="submit">Log In</button>
              <p className="form-feedback">{loginError}</p>
            </form>
          </section>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-grid" />

      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-badge">FLR</div>
          <div>
            <h1>FLORENCE Architecture</h1>
            <p>{currentUser.name} | {roleLabels[currentUser.role]}</p>
          </div>
        </div>
        <div className="top-actions">
          <button className="btn ghost" onClick={() => navigate("profile")}>My Profile</button>
          <button className="btn ghost" onClick={handleLogout}>Log Out</button>
        </div>
      </header>

      <main className="layout">
        <aside className="sidebar card reveal">
          <h2>System Menu</h2>
          <p className="muted">Role-based access</p>
          <nav className="nav-list">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`nav-item ${activePage === item.key ? "active" : ""}`}
                onClick={() => navigate(item.key)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="content">
          {feedback ? <p className="status-banner">{feedback}</p> : null}
          {content}
        </section>
      </main>
    </>
  );
}

export default App;
