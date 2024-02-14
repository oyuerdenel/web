"use client";

import Image from 'next/image';
import semver from 'semver';

import { Checkbox } from "@nextui-org/react";
import { RemoveButton } from "@/components/molecules";
import { removeDevice } from "@/actions/device";
import { Device } from "@/type";
import { useAuth } from '@/components/context/auth';
import { AuthError, processResponse } from '@/utils';

import imgOpera from '@public/images/logos/icons8-opera-50.png';
import imgFirefox from '@public/images/logos/icons8-firefox-50.png';
import imgChrome from '@public/images/logos/icons8-chrome-50.png';
import imgSafari from '@public/images/logos/icons8-safari-50.png';
import imgEdge from '@public/images/logos/icons8-edge-50.png';
import imgOther from '@public/images/logos/icons8-web-48.png';
import imgBogd from '@public/images/logo-48.png';


import imgWindows from '@public/images/logos/icons8-windows-50.png';
import imgUbuntu from '@public/images/logos/icons8-ubuntu-50.png';
import imgMacos from '@public/images/logos/apple-50.png';
import imgAndroid from '@public/images/logos/icons8-android-phone-50.png';
import imgIphone from '@public/images/logos/icons8-iphone-14-50.png';
import imgLinux from '@public/images/logos/icons8-linux-50.png';
import imgOtherOs from '@public/images/logos/icons8-computer-48.png';

export function DeviceRow({ device }: { device: Device }) {
  const { onOpenAuthRequiredModal } = useAuth();

  return (<tr key={device.uuid}>
    <td><Checkbox name="uuid" value={device.uuid} readOnly={device.is_current} disabled={device.is_current} /></td>
    <td>
      <div className='w-9 h-9 relative'>
        <Os className="absolute bottom-0 right-0" type={getOsType(device.os_version)} />
        <Browser className="absolute top-0 left-0 z-10 drop-shadow-md" type={getBrowserType(device.device_name, device.app_version)} />
      </div>
    </td>
    <td>{device.device_name.substring(0, 25)}</td>
    <td>{device.os_version}</td>
    <td>{device.ip_address}</td>
    <td>{device.last_used}</td>
    {(true || !device.is_current) && <td><RemoveButton onPress={async () => {
      try {
        processResponse(await removeDevice(device.uuid));
      } catch (e) {

        console.log('e', e);
        if (e instanceof AuthError) {
          console.log('AuthError', (e as AuthError));
          onOpenAuthRequiredModal('/devices');
        }
      }
    }}>Хасах</RemoveButton>
    </td>}
  </tr>)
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
  if (deviceOs.indexOf('ubuntu') > -1)
    return 'ubuntu';
  else if (deviceOs.indexOf('windows') > -1)
    return 'windows';
  else if (deviceOs.indexOf('android') > -1)
    return 'android';
  else if (deviceOs.indexOf('iphone') > -1)
    return 'iphone';
  else if (deviceOs.indexOf('linux') > -1)
    return 'linux';
  else if (deviceOs.indexOf('macintosh') > -1)
    return 'macos';

  return 'other';
}

function getBrowserType(deviceName: string, appVersion?: string) {
  deviceName = deviceName.toLowerCase();

  if (deviceName.indexOf('firefox') > -1)
    return 'firefox';
  else if (deviceName.indexOf('chrome') > -1)
    return 'chrome';
  else if (deviceName.indexOf('edge') > -1)
    return 'edge';
  else if (deviceName.indexOf('safari') > -1)
    return 'safari';
  else if (deviceName.indexOf('opera') > -1)
    return 'opera';

  if (semver.valid(appVersion)) {
    return 'bogd'
  }

  return 'other';
}

function Os({ type = 'other', ...restProps }) {
  var src;
  switch (type) {
    case 'windows':
      src = imgWindows;
      break;
    case 'ubuntu':
      src = imgUbuntu;
      break;
    case 'macos':
      src = imgMacos;
      break;
    case 'android':
      src = imgAndroid;
      break;
    case 'iphone':
      src = imgIphone;
      break;
    case 'linux':
      src = imgLinux;
      break;
    case 'other':
    default:
      src = imgOtherOs;
      break;
  }

  return (<Image src={src} width={25} height={25} alt={type} {...restProps} />);
}

function Browser({ type = 'other', ...restProps }) {
  var src;
  switch (type) {
    case 'opera':
      src = imgOpera;
      break;
    case 'safari':
      src = imgSafari;
      break;
    case 'edge':
      src = imgEdge;
      break;
    case 'chrome':
      src = imgChrome;
      break;
    case 'firefox':
      src = imgFirefox;
      break;
    case 'bogd':
      src = imgBogd;
      break;
    case 'other':
    default:
      src = imgOther;
      break;
  }

  return (<Image src={src} width={25} height={25} alt={type} {...restProps} />);
}