import { getCurrentUser } from "@/services/AuthService";
import Navbar from "./Navbar";

// Server Component: baca sesi login di server, lalu kirim hasilnya ke Navbar
export default async function NavbarSession() {
  const user = await getCurrentUser();
  return <Navbar user={user} />;
}
