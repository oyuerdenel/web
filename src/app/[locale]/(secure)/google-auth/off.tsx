import { reqOffTwoFa } from "@/actions/google-auth";
import { Switch } from "@heroui/react";
import { useState } from "react";
import { toast } from "sonner";

export default function Off({isEnabled}:{isEnabled?:boolean}){
    const [errorMessageOffAuth, setErrorMessageOffAuth] = useState(
        "" as string | undefined
    );
    const handleOffSubmit = async () => {
        try {
          const response = await reqOffTwoFa();
          setErrorMessageOffAuth(response.message);
        } catch (e) {
          if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        }
      };
    return(
       <div>
        <Switch onChange={handleOffSubmit} isSelected={true} > Унтраах</Switch>
        {errorMessageOffAuth && <p>{errorMessageOffAuth}</p>}
      </div>
    )
}