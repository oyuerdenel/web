"use server";
import { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, EditTemplateBody, Template } from "@/lib/data/types";
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";

export async function removeTemplate(id: number) {
  const editTemplateBody: EditTemplateBody = {
    is_del: 1,
    template_id: id,
  };
  let templateRsp: ApiResponse<any>;
  try {
    templateRsp = await callApi(APIS.EDIT_TEMPLATE, editTemplateBody);
    if (!templateRsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, templateRsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(templateRsp.message as string);
}
