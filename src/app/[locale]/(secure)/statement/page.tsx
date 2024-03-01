import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/auth.config"
import CancelButton from "@/components/atom/CancelButton";
import ResetButton from "./reset-button";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (session) {
    return (
      <>
        <h1>Protected Page</h1>
        <p>You can view this page because you are signed in.</p>
        <ul>
          {session.roles.map(role =>
            <li key={`role_${role}`}>{role}</li>)}
        </ul>
        <CancelButton />
        <ResetButton />
      </>
    )
  }
  return <p>Access Denied</p>
}