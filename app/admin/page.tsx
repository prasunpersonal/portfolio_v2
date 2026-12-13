import { Suspense } from "react";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import AdminLogin from "./components/AdminLogin";
import AdminPanel from "./components/AdminPanel";

async function AdminContent() {
	await connection();
	const authenticated = await isAdminAuthenticated();
	return authenticated ? <AdminPanel /> : <AdminLogin />;
}

export default function AdminPage() {
	return (
		<Suspense fallback={<main className="flex min-h-dvh items-center justify-center text-text-muted">Checking admin access...</main>}>
			<AdminContent />
		</Suspense>
	);
}
