import crypto from "crypto"
import { encodeFormBody, ErrorCode, BogdError } from "@/utils";
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/auth.config";

const ENCRYPTION_ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY = <string>process.env.ENC_SECRET;
const HOST = <string>process.env.API_HOST;

export const PATH = {
  LOGIN: '/authentication/login2',
  REQUEST_2FA: '/verification/sendcode',
  VERIFY_CODE: '/verification/verify'
};

export const verifyCode = async({ code, v_id, uuid, req = null }) => {
  const session = await getServerSession(authOptions);
  // const token = getToken(GetServerSidePropsContext['req'])
  if (session) {
    return post(PATH.VERIFY_CODE, {
      header: {
        uuid,
        lang_code: 'MN',
        access_token: session?.remoteAccessToken,
        device: 'some_device'
      },
      body: {
        v_id,
        v_code: code
      }
    });
  }

  return null;
}

export const requestConfirmationCode = async ({ type, method, uuid, req = null }) => {
  const session = await getServerSession(authOptions);
  // const token = getToken(GetServerSidePropsContext['req'])
  if (session) {
    console.log('session', session);
    const response = post(PATH.REQUEST_2FA, {
      header: {
        uuid,
        lang_code: 'MN',
        access_token: session?.remoteAccessToken,
        device: 'some_device'
      },
      body: {
        v_type: type,
        v_method: getMethod(method),
        v_value: session?.user[method]
      }
    });

    return response;
  }

  return null;
}

function getMethod(m) {
  switch(m) {
    default:
    case 'mobile':
      return 'PHONE';
    case 'email':
      return 'EMAIL';
  }
}

export const login = async ({ username, password, uuid, req = null }) => {
  return post(PATH.LOGIN, { header: { uuid, lang_code: 'mn' }, body: { username, password } });
}

const post = async (path: string, data: object) => {
  let response = null;
  console.log('data', data);
  const postdata = encryptData(data);

  console.debug('url:', HOST + path);

  try {
    var formdata = encodeFormBody(postdata)
    response = await fetch(HOST + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formdata,
    })

    // console.log('fetch response', response);
  } catch (e) {
    // console.log('auth error', e);
    if (!(e instanceof Error)) {
      e = new Error(e);
    }
    throw new BogdError(ErrorCode.FetchError, null, (<Error>e).message);
  }

  if (!response.ok) {
    if(response.status === 401) {
      throw new BogdError(ErrorCode.TokenExpired, null, 'token expired relogin');
    }
    throw new BogdError(ErrorCode.FetchError, response,  'fetch response NOT ok');
  }

  let resp = null;
  resp = await response.json();
  // console.log('resp', resp);
  const rsp = decryptData(resp);
  return rsp;
}

const encryptData = (payload: object) => {
  // console.log('payload:', payload);
  // console.log(JSON.stringify(payload));
  // console.log('secret key:', ENCRYPTION_KEY);
  var binaryEncryptionKey = Buffer.from(ENCRYPTION_KEY, "base64");
  var binaryIV = crypto.randomBytes(16);

  // console.log('key length', binaryEncryptionKey.length);

  var cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, binaryEncryptionKey, binaryIV);

  // When encrypting, we're converting the UTF-8 input to base64 output.
  var encryptedInput = (
    cipher.update(JSON.stringify(payload), "utf8", "base64") +
    cipher.final("base64")
  );


  const postdata = {
    payload: encryptedInput,
    iv: binaryIV.toString('base64')
  }

  // console.log('encrypted: ', postdata);
  return postdata;
}

const decryptData = (response: any) => {
  var binaryEncryptionKey = Buffer.from(<string>process.env.ENC_SECRET, "base64");
  var binaryIV = Buffer.from(response.iv, "base64");
  var decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, binaryEncryptionKey, binaryIV);

  var decryptedData = Buffer.concat([decipher.update(response.payload, 'base64'), decipher.final()]);
  var jsonParsed = JSON.parse(decryptedData.toString());

  // console.log('decrypted: ', jsonParsed);
  return jsonParsed;
}