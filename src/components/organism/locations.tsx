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
      setLocations(response.loc_list.filter(loc=> loc.loc_type == "BR"));
    });
    // eslint-disable-next-line
  }, []);

  return (
    <div className="grid grid-cols-2 gap-2">
      {locations.map((loc) => (
        <Loc key={loc.loc_code} location={loc} />
      ))}
    </div>
  );
};

function Loc({ location }: { location: Location }) {
  return (
    <Card shadow="sm" className="cursor-pointer">
      <CardBody className="p-0 flex flex-row">
        <div className="flex-1 w-1/2">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            className="flex-1 h-full rounded-r-none"
            classNames={{wrapper: "rounded-r-none", zoomedWrapper: "rounded-r-none" }}
          />
        </div>
        <div className="flex-1 flex w-1/2 p-1 overflow-hidden">
          <h6 className="text-bogdPrimary">{location.loc_name}</h6>
        </div>
      </CardBody>
    </Card>
  );
}

export default BranchLocations;
