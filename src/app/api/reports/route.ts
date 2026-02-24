/**
 * 检验单列表与新增 API
 * GET: 分页查询 + 按 patientId/status 筛选，include patient.name
 * POST: 新增检验单
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  createReportSchema,
  type CreateReportInput,
} from "@/lib/validations";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

/** GET /api/reports — 分页 + patientId/status 筛选，携带 patient.name */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number(searchParams.get("pageSize")) || DEFAULT_PAGE_SIZE)
    );
    const patientIdParam = searchParams.get("patientId");
    const status = searchParams.get("status")?.trim() ?? "";

    const where: { patientId?: number; status?: string } = {};
    if (patientIdParam) {
      const patientId = Number(patientIdParam);
      if (!Number.isNaN(patientId) && patientId > 0) {
        where.patientId = patientId;
      }
    }
    if (status) {
      where.status = status;
    }

    const [list, total] = await Promise.all([
      db.testReport.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          patient: {
            select: { name: true },
          },
        },
      }),
      db.testReport.count({ where }),
    ]);

    return Response.json({
      success: true,
      data: list,
      total,
      page,
      pageSize,
    });
  } catch (e) {
    console.error("[GET /api/reports]", e);
    return Response.json(
      { success: false, error: "查询检验单列表失败" },
      { status: 500 }
    );
  }
}

/** POST /api/reports — 新增检验单（默认状态 pending） */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const message =
        Object.values(first).flat().join("；") || "请求参数校验失败";
      return Response.json(
        { success: false, error: message },
        { status: 400 }
      );
    }

    const input = parsed.data as CreateReportInput;

    // 校验患者存在
    const patient = await db.patient.findUnique({
      where: { id: input.patientId },
    });
    if (!patient) {
      return Response.json(
        { success: false, error: "患者不存在" },
        { status: 400 }
      );
    }

    const report = await db.testReport.create({
      data: {
        patientId: input.patientId,
        sampleType: input.sampleType,
        testItem: input.testItem,
        doctorName: input.doctorName,
        status: "pending",
      },
      include: {
        patient: {
          select: { name: true },
        },
      },
    });

    return Response.json({ success: true, data: report });
  } catch (e) {
    console.error("[POST /api/reports]", e);
    return Response.json(
      { success: false, error: "新增检验单失败" },
      { status: 500 }
    );
  }
}
