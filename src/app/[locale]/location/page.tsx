import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { Image, Table, TableHeader, TableBody, TableRow, TableCell, TableColumn } from '@nextui-org/react';
import { AuthError, processResponse } from "@/lib/utils";
import { LocationResponse} from "@/lib/data/types";
import { redirect } from "next/navigation";
import { fetchLocations } from "@/actions/location";
/**
 * is import api.server correct here? hybrid import?
 */

export default async function Page() {
 const session = await getServerSession(authOptions);

  const t = await getTranslations("accounts");
  let locations: LocationResponse;
    locations = processResponse(await fetchLocations()) as LocationResponse;
    //locations.loc_list.forEach(console.log);
    
    /*<li key={`${loc.latitude}-${loc.longitude}-${loc.loc_name}`}>
              <h3>{loc.bus_hours}</h3>
              <h3>{loc.address}</h3>
              <h3>{loc.phone}</h3>
              <h3>{loc.loc_code}</h3>
              <h3>{loc.latitude}</h3>
              <h3>{loc.loc_loc}</h3>
              <h3>{loc.loc_name}</h3>
              <h3>{loc.fax}</h3>
              <h3>{loc.email}</h3>
              <h3>{loc.longitude}</h3>
              <Image src={loc.img_url} width={100} height={100}/>
              
            </li>
            */
    return (
      <div>
        Locations
      </div>
        
    );
}
