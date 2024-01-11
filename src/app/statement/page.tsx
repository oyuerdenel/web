import { getServerSession } from "next-auth/next"
import { authConfig } from "@/app/auth.config"

export default async function Page() {
  const session = await getServerSession(authConfig)
  console.log('session: ', session);

  if (session) {


    return (
      <>
        <h1>Protected Page</h1>
        <p>You can view this page because you are signed in.</p>
        <ul>
          {session.user.roles.map(role =>
          <li>{role}</li>)}
        </ul>
      </>
    )
  }
  return <p>Access Denied</p>
}