/**
 * 患者列表与新增 API
 * GET: 分页查询 + 姓名模糊搜索
 * POST: 新增患者
 */
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import {
  createPatientSchema,
  type CreatePatientInput,
} from "@/lib/validations";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

/** GET /api/patients — 分页 + 姓名模糊搜索 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const pageSize = Math.min(
      MAX_PAGE_SIZE,
      Math.max(1, Number(searchParams.get("pageSize")) || DEFAULT_PAGE_SIZE)
    );
    const name = searchParams.get("name")?.trim() ?? "";

    const where = name
      ? { name: { contains: name } }
      : {};

    const [list, total] = await Promise.all([
      db.patient.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      db.patient.count({ where }),
    ]);

    return Response.json({
      success: true,
      data: list,
      total,
      page,
      pageSize,
    });
  } catch (e) {
    console.error("[GET /api/patients]", e);
    return Response.json(
      { success: false, error: "查询患者列表失败" },
      { status: 500 }
    );
  }
}

/** POST /api/patients — 新增患者 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown;
    const parsed = createPatientSchema.safeParse(body);

    if (!parsed.success) {
      const first = parsed.error.flatten().fieldErrors;
      const message =
        Object.values(first).flat().join("；") || "请求参数校验失败";
      return Response.json(
        { success: false, error: message },
        { status: 400 }
      );
    }

    const input = parsed.data as CreatePatientInput;
    const patient = await db.patient.create({
      data: {
        name: input.name,
        age: input.age,
        gender: input.gender,
        phone: input.phone,
      },
    });

    return Response.json({ success: true, data: patient });
  } catch (e) {
    console.error("[POST /api/patients]", e);
    return Response.json(
      { success: false, error: "新增患者失败" },
      { status: 500 }
    );
  }
}
