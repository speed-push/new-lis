/**
 * 单个患者详情、更新、删除 API
 * GET: 查询详情（含关联检验单）
 * PUT: 更新信息
 * DELETE: 删除患者（级联删除关联检验单）
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { updatePatientSchema, type UpdatePatientInput } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/patients/[id] — 单个患者详情（含检验单） */
export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const patientId = Number(id);
    if (Number.isNaN(patientId) || patientId < 1) {
      return Response.json(
        { success: false, error: "无效的患者 ID" },
        { status: 400 }
      );
    }

    const patient = await db.patient.findUnique({
      where: { id: patientId },
      include: { reports: true },
    });

    if (!patient) {
      return Response.json(
        { success: false, error: "患者不存在" },
        { status: 404 }
      );
    }

    return Response.json({ success: true, data: patient });
  } catch (e) {
    console.error("[GET /api/patients/[id]]", e);
    return Response.json(
      { success: false, error: "查询患者详情失败" },
      { status: 500 }
    );
  }
}

/** PUT /api/patients/[id] — 更新患者信息 */
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const patientId = Number(id);
    if (Number.isNaN(patientId) || patientId < 1) {
      return Response.json(
        { success: false, error: "无效的患者 ID" },
        { status: 400 }
      );
    }

    const body = (await request.json()) as unknown;
    const parsed = updatePatientSchema.safeParse(body);

    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const message =
        Object.values(first).flat().join("；") || "请求参数校验失败";
      return Response.json(
        { success: false, error: message },
        { status: 400 }
      );
    }

    const existing = await db.patient.findUnique({
      where: { id: patientId },
    });
    if (!existing) {
      return Response.json(
        { success: false, error: "患者不存在" },
        { status: 404 }
      );
    }

    const input = parsed.data as UpdatePatientInput;
    const patient = await db.patient.update({
      where: { id: patientId },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.age !== undefined && { age: input.age }),
        ...(input.gender !== undefined && { gender: input.gender }),
        ...(input.phone !== undefined && { phone: input.phone }),
      },
    });

    return Response.json({ success: true, data: patient });
  } catch (e) {
    console.error("[PUT /api/patients/[id]]", e);
    return Response.json(
      { success: false, error: "更新患者失败" },
      { status: 500 }
    );
  }
}

/** DELETE /api/patients/[id] — 删除患者（级联删除检验单） */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;
    const patientId = Number(id);
    if (Number.isNaN(patientId) || patientId < 1) {
      return Response.json(
        { success: false, error: "无效的患者 ID" },
        { status: 400 }
      );
    }

    const existing = await db.patient.findUnique({
      where: { id: patientId },
    });
    if (!existing) {
      return Response.json(
        { success: false, error: "患者不存在" },
        { status: 404 }
      );
    }

    await db.patient.delete({
      where: { id: patientId },
    });

    return Response.json({ success: true, data: null });
  } catch (e) {
    console.error("[DELETE /api/patients/[id]]", e);
    return Response.json(
      { success: false, error: "删除患者失败" },
      { status: 500 }
    );
  }
}
