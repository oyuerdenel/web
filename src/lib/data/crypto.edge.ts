/**
 * edge runtime дээр ажиллах encyption decryption function-ууд
 *
 * middleware дээр encryption хийж байхад ашиглаж байсан
 */

const ENCRYPTION_ALGORITHM = {
  name: "AES-CBC",
  length: 256,
};
const ENCRYPTION_KEY = <string>process.env.ENC_SECRET;

export const encryptData = async (payload: object) => {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(16));

  let enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(payload));

  const encryptedInput = await crypto.subtle.encrypt(
    {
      ...ENCRYPTION_ALGORITHM,
      iv: iv,
    },
    key,
    plaintext
  );

  var decoder = new TextDecoder("utf8");

  const postdata = {
    payload: btoa(decoder.decode(new Uint8Array(encryptedInput))),
    iv: btoa(decoder.decode(new Uint8Array(iv))),
  };

  return postdata;
};

function getKey() {
  var binaryEncryptionKey = Buffer.from(ENCRYPTION_KEY, "base64");
  return crypto.subtle.importKey(
    "raw",
    binaryEncryptionKey,
    ENCRYPTION_ALGORITHM,
    true,
    ["encrypt", "decrypt"]
  );
}

export const decryptData = async (response: any) => {
  const key = await getKey();
  var iv = Buffer.from(response.iv, "base64");
  var encrypted = Buffer.from(response.payload, "base64");

  const decrypted = await crypto.subtle.decrypt(
    {
      ...ENCRYPTION_ALGORITHM,
      iv,
    },
    key,
    encrypted
  );

  const dec = new TextDecoder();
  var jsonParsed = JSON.parse(dec.decode(decrypted));

  return jsonParsed;
};
