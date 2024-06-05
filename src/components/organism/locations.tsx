import { fetchLocations } from "@/actions/location";
import { Location, LocationResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { Card, CardBody, Image } from "@nextui-org/react";
import { useEffect, useState } from "react";

const BranchLocations = () => {
  const [locations, setLocations] = useState([] as Location[]);

  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      setLocations(response.loc_list);
    });
    // eslint-disable-next-line
  }, []);

  console.log("locations", locations);

  return (
    <div className="grid grid-cols-2 gap-2">
      {locations.map((loc) => (
        <Loc location={loc} />
      ))}
    </div>
  );
};

function Loc({ location }: { location: Location }) {
  return (
    <Card>
      <CardBody className="p-0 flex flex-row">
        <div className="flex-1 w-1/2">
          <Image
            isZoomed
            src={location.img_url}
            className="flex-1 h-full"
          />
        </div>
        <div className="flex-1 flex  w-1/2 overflow-hidden">
          <h4 className="text-bogdPrimary">{location.loc_name}</h4>
        </div>
      </CardBody>
    </Card>
  );
}

export default BranchLocations;
