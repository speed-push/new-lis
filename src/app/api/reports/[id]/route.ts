/**
 * 单个检验单详情、更新、删除 API
 * GET: 查询详情（含患者信息）
 * PUT: 更新检验单（状态、结果数据）
 * DELETE: 删除检验单
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  updateReportSchema,
  type UpdateReportInput,
} from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/reports/[id] — 单个检验单详情（含患者信息） */
export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const reportId = Number(id);
    if (Number.isNaN(reportId) || reportId < 1) {
      return Response.json(
        { success: false, error: "无效的检验单 ID" },
        { status: 400 }
      );
    }

    const report = await db.testReport.findUnique({
      where: { id: reportId },
      include: {
        patient: true,
      },
    });

    if (!report) {
      return Response.json(
        { success: false, error: "检验单不存在" },
        { status: 404 }
      );
    }

    return Response.json({ success: true, data: report });
  } catch (e) {
    console.error("[GET /api/reports/[id]]", e);
    return Response.json(
      { success: false, error: "查询检验单详情失败" },
      { status: 500 }
    );
  }
}

/** PUT /api/reports/[id] — 更新检验单（状态、结果数据） */
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const reportId = Number(id);
    if (Number.isNaN(reportId) || reportId < 1) {
      return Response.json(
        { success: false, error: "无效的检验单 ID" },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = updateReportSchema.safeParse(body);

    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const message =
        Object.values(first).flat().join("；") || "请求参数校验失败";
      return Response.json(
        { success: false, error: message },
        { status: 400 }
      );
    }

    const existing = await db.testReport.findUnique({
      where: { id: reportId },
    });
    if (!existing) {
      return Response.json(
        { success: false, error: "检验单不存在" },
        { status: 404 }
      );
    }

    const input = parsed.data as UpdateReportInput;
    const report = await db.testReport.update({
      where: { id: reportId },
      data: {
        ...(input.status !== undefined && { status: input.status }),
        ...(input.resultData !== undefined && { resultData: input.resultData }),
      },
      include: {
        patient: {
          select: { name: true },
        },
      },
    });

    return Response.json({ success: true, data: report });
  } catch (e) {
    console.error("[PUT /api/reports/[id]]", e);
    return Response.json(
      { success: false, error: "更新检验单失败" },
      { status: 500 }
    );
  }
}

/** DELETE /api/reports/[id] — 删除检验单 */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const reportId = Number(id);
    if (Number.isNaN(reportId) || reportId < 1) {
      return Response.json(
        { success: false, error: "无效的检验单 ID" },
        { status: 400 }
      );
    }

    const existing = await db.testReport.findUnique({
      where: { id: reportId },
    });
    if (!existing) {
      return Response.json(
        { success: false, error: "检验单不存在" },
        { status: 404 }
      );
    }

    await db.testReport.delete({
      where: { id: reportId },
    });

    return Response.json({ success: true, data: null });
  } catch (e) {
    console.error("[DELETE /api/reports/[id]]", e);
    return Response.json(
      { success: false, error: "删除检验单失败" },
      { status: 500 }
    );
  }
}
