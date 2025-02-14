"use client";

import Image from "next/image";
const semver = require("semver");
import { Checkbox } from "@heroui/react";
import { RemoveButton } from "@/components/atom";
import { removeDevice } from "@/actions/device";
import { Device } from "@/lib/data/types";
import { useAuth } from "@/components/context/auth";
import { AuthError, processResponse } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { TableCell, TableRow } from "@/components/ui/table";

const appImages: {
  [key: string]: any;
} = {
  opera: require("@public/images/logos/icons8-opera-50.png"),
  firefox: require("@public/images/logos/icons8-firefox-50.png"),
  chrome: require("@public/images/logos/icons8-chrome-50.png"),
  safari: require("@public/images/logos/icons8-safari-50.png"),
  edge: require("@public/images/logos/icons8-edge-50.png"),
  other: require("@public/images/logos/icons8-web-48.png"),
  bogd: require("@public/images/logo-48.png"),
};

const osImages: {
  [key: string]: any;
} = {
  windows: require("@public/images/logos/icons8-windows-50.png"),
  ubuntu: require("@public/images/logos/icons8-ubuntu-50.png"),
  macos: require("@public/images/logos/apple-50.png"),
  android: require("@public/images/logos/icons8-android-phone-50.png"),
  iphone: require("@public/images/logos/icons8-iphone-14-50.png"),
  linux: require("@public/images/logos/icons8-linux-50.png"),
  other: require("@public/images/logos/icons8-computer-48.png"),
};

export function DeviceRow({ device }: { device: Device }) {
  const { onOpenAuthRequiredModal } = useAuth();
  const t = useTranslations("global");

  return (
    <TableRow key={device.uuid}>
      <TableCell>
        <Checkbox
          name="uuid"
          value={device.uuid}
          readOnly={device.is_current}
          disabled={device.is_current}
        />
      </TableCell>
      <TableCell>
        <div className="w-9 h-9 relative">
          <Os
            className="absolute bottom-0 right-0"
            type={getOsType(device.os_version)}
          />
          <Browser
            className="absolute top-0 left-0 z-10 drop-shadow-md"
            type={getBrowserType(device.device_name, device.app_version)}
          />
        </div>
      </TableCell>
      <TableCell>{device.device_name.substring(0, 25)}</TableCell>
      <TableCell>{device.os_version}</TableCell>
      <TableCell>{device.ip_address}</TableCell>
      <TableCell>{device.last_used}</TableCell>
      {!device.is_current && (
        <TableCell>
          <RemoveButton
            onPress={async () => {
              try {
                processResponse(await removeDevice(device.uuid));
              } catch (e) {
                // console.log("e", e);
                if (e instanceof AuthError) {
                  // console.log("AuthError", e as AuthError);
                  onOpenAuthRequiredModal("/devices");
                } else {
                  throw e;
                }
              }
            }}
          >
            {t("remove")}
          </RemoveButton>
        </TableCell>
      )}
    </TableRow>
  );
}

/**
 *
 * @TODO test on iphone, macos, linux, android
 *
 * @param deviceOs
 * @returns
 */
function getOsType(deviceOs: string) {
  deviceOs = deviceOs.toLowerCase();
  if (deviceOs.indexOf("ubuntu") > -1) return "ubuntu";
  else if (deviceOs.indexOf("windows") > -1) return "windows";
  else if (deviceOs.indexOf("android") > -1) return "android";
  else if (deviceOs.indexOf("iphone") > -1) return "iphone";
  else if (deviceOs.indexOf("linux") > -1) return "linux";
  else if (deviceOs.indexOf("macintosh") > -1) return "macos";

  return "other";
}

function getBrowserType(deviceName: string, appVersion?: string) {
  deviceName = deviceName.toLowerCase();

  if (deviceName.indexOf("firefox") > -1) return "firefox";
  else if (deviceName.indexOf("chrome") > -1) return "chrome";
  else if (deviceName.indexOf("edge") > -1) return "edge";
  else if (deviceName.indexOf("safari") > -1) return "safari";
  else if (deviceName.indexOf("opera") > -1) return "opera";

  if (semver.valid(appVersion)) {
    return "bogd";
  }
  return "other";
}

function Os({ type = "other", ...restProps }) {
  return (
    <Image
      src={osImages[type]}
      width={25}
      height={25}
      alt={type}
      {...restProps}
    />
  );
}

function Browser({ type = "other", ...restProps }) {
  return (
    <Image
      src={appImages[type]}
      width={25}
      height={25}
      alt={type}
      {...restProps}
    />
  );
}
