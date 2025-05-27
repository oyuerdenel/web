import { fetchLocations } from "@/actions/location";
import { Location, LocationResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { Card, CardBody, Image } from "@heroui/react";
import { useEffect, useState } from "react";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
const BranchLocations = () => {
  const [locations, setLocations] = useState([] as Location[]);

  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      setLocations(response.loc_list.filter(loc => loc.loc_type == "BR"));
    });
    // eslint-disable-next-line
  }, []);

  return (
    <div className="grid gap-2">
      {locations.map((loc) => (
        <Loc key={loc.loc_code} location={loc} />

      ))}
    </div>
  );
};
const now = new Date();
// console.log("now", now)
// const localTime = now.toLocaleTimeString();
// console.log("localTime", localTime)

function Loc({ location }: { location: Location }) {

  const fullAddress = location.address;
  const address = fullAddress.split(', ').slice(-2).join(', ');

  const FullHours = location.bus_hours;
  // console.log("FullHours", FullHours);
  const lastHours = FullHours.match(/\d{2}:\d{2}-\d{2}:\d{2}/);
  let endTime = '';
  if (lastHours) {
    endTime = lastHours[0].split('-')[1];
  }
  console.log("endTime", endTime);

  const [endHour, endMinute] = endTime.split(':').map(Number);
  const closingTime = new Date();
  closingTime.setHours(endHour);
  closingTime.setMinutes(endMinute);
  closingTime.setSeconds(0);


  const diffMs = closingTime.getTime() - now.getTime();
  const diffMinutes = diffMs / (1000 * 60);

  let status = '';
  if (diffMinutes <= 60 && diffMinutes > 0) {
    status = 'Удахгүй хаана';
  } else if (diffMinutes <= 0) {
    status = 'Хаалттай';
  } else {
    status = 'Нээлттэй';
  }

  console.log('Төлөв:', status);

  return (
    <Card shadow="sm" className="cursor-pointer">
      <CardBody className="p-0 flex flex-row w-full">
        {/* <div className="flex-1 w-1/2">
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
        </div> */}


        <div className="flex-[2] flex flex-col p-1 overflow-hidden gap-1">
          <h6 className="text-bogdPrimary">{location.loc_name}</h6>
          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><TfiLocationPin /></span>
            <p className="ml-2 text-sm font-medium">{address}</p>
          </div>

          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><LuClock4 /></span>
            <p className="ml-2 text-sm">{status} 18:00</p>
          </div>

          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><LuPhoneIncoming /></span>
            <p className="ml-2 text-sm">{location.phone}</p>
          </div>
          <p></p>
          <p></p>
        </div>
        <div className="flex justify-end w-1/2 flex-[1]">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            className="h-auto rounded-r-none w-[100px] p-2"
            classNames={{
              wrapper: "rounded-r-none",
              zoomedWrapper: "rounded-r-none",
            }}
          />
        </div>



      </CardBody>
    </Card>
  );
}

export default BranchLocations;
