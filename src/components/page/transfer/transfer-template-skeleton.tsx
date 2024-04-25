import { Card, CardBody, Skeleton } from "@nextui-org/react";

export default function ModalBodySkeleton({ length = 7 }: { length?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length }, (v: number, index: number) => (
        <Card className="mx-2" key={index}>
          <CardBody className="flex flex-row items-center justify-around">
            <Skeleton className="h-6 w-6 rounded before:border-t-0 mx-1" />
            <div className="flex flex-col gap-2 flex-1  ml-2 my-3">
              <Skeleton
                className={`h-4 rounded before:border-t-0 ${getRandomWidth(
                  2,
                  7
                )}`}
              />
              <Skeleton
                className={`h-3 rounded before:border-t-0 ${getRandomWidth(
                  3,
                  9
                )}`}
              />
            </div>
            <div className="w-4"></div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

function getRandomWidth(min = 1, max = 12) {
  var denominator = 12;
  var numenator = Math.round(Math.random() * (max - min) + min);

  for (var i = 6; i >= 2; i--) {
    if (i === 5) continue;
    if (numenator % i == 0) {
      numenator = numenator / i;
      denominator = denominator / i;
      break;
    }
  }

  return `w-${numenator}/${denominator}`;
}
