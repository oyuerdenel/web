/**
 * node environment дээр ашиглагдах encryption decryption function-ууд
 */

import crypto from "crypto";

const ENCRYPTION_ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY = process.env.ENC_SECRET as string;

export const encryptData = async (payload: object) => {
  var binaryEncryptionKey = Buffer.from(ENCRYPTION_KEY, "base64");
  var binaryIV = crypto.randomBytes(16);

  var cipher = crypto.createCipheriv(
    ENCRYPTION_ALGORITHM,
    binaryEncryptionKey,
    binaryIV
  );

  // When encrypting, we're converting the UTF-8 input to base64 output.
  var encryptedInput =
    cipher.update(JSON.stringify(payload), "utf8", "base64") +
    cipher.final("base64");

  const postdata = {
    payload: encryptedInput,
    iv: binaryIV.toString("base64"),
  };

  return postdata;
};

export const decryptData = async (response: any) => {
  var binaryEncryptionKey = Buffer.from(ENCRYPTION_KEY, "base64");
  var binaryIV = Buffer.from(response.iv, "base64");
  var decipher = crypto.createDecipheriv(
    ENCRYPTION_ALGORITHM,
    binaryEncryptionKey,
    binaryIV
  );

  var decryptedData = Buffer.concat([
    decipher.update(response.payload, "base64"),
    decipher.final(),
  ]);
  var jsonParsed = JSON.parse(decryptedData.toString());

  return jsonParsed;
};
