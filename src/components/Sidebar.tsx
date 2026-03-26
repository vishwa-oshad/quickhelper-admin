import { NavLink } from "react-router-dom";

type SidebarProps = {
	onLogout: () => Promise<void>;
};

const navItems = [
	{ to: "/dashboard", label: "Dashboard" },
	{ to: "/users", label: "Users" },
	{ to: "/providers", label: "Service Providers" },
	{ to: "/worker-approvals", label: "Worker Approvals" },
	{ to: "/bookings", label: "Bookings" },
	{ to: "/analytics", label: "Analytics & Reports" },
	{ to: "/commission", label: "Commission Settings" },
];

const serviceManagementItems = [
	{ to: "/service-categories", label: "Categories" },
	{ to: "/service-management", label: "Services" },
];

export default function Sidebar({ onLogout }: SidebarProps) {
	return (
		<aside className="sidebar">
			<div className="sidebar-brand">
				<span className="brand-pulse" />
				<div>
					<p className="brand-title">Quick Helper</p>
					<p className="brand-subtitle">Admin Console</p>
				</div>
			</div>

			<nav className="sidebar-nav" aria-label="Main navigation">
				{navItems.map((item) => (
					<NavLink
						key={item.to}
						to={item.to}
						className={({ isActive }) =>
							`sidebar-link ${isActive ? "sidebar-link-active" : ""}`
						}
					>
						{item.label}
					</NavLink>
				))}

				<div className="sidebar-group-label">Service Management</div>
				{serviceManagementItems.map((item) => (
					<NavLink
						key={item.to}
						to={item.to}
						className={({ isActive }) =>
							`sidebar-link sidebar-link-sub ${isActive ? "sidebar-link-active" : ""}`
						}
					>
						{item.label}
					</NavLink>
				))}
			</nav>

			<button type="button" className="sidebar-logout" onClick={() => void onLogout()}>
				Logout
			</button>
		</aside>
	);
}
