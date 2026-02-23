import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { hashSync } from "bcryptjs";

// Prisma 7 SQLite 必须使用 adapter
const url = process.env.DATABASE_URL ?? "file:./dev.db";
const dbPath = url.startsWith("file:") ? url.slice(5).trim() || "./dev.db" : url;
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  // 系统用户：密码使用 bcrypt 加密
  const adminPassword = hashSync("admin123", 10);
  const doctorPassword = hashSync("doctor123", 10);

  await prisma.user.upsert({
    where: { email: "admin@lis.com" },
    update: {},
    create: {
      email: "admin@lis.com",
      name: "系统管理员",
      password: adminPassword,
      role: "admin",
    },
  });
  await prisma.user.upsert({
    where: { email: "doctor@lis.com" },
    update: {},
    create: {
      email: "doctor@lis.com",
      name: "张医生",
      password: doctorPassword,
      role: "doctor",
    },
  });

  // 至少 10 个患者（中文姓名，不同性别和年龄）
  const patientsData = [
    { name: "王芳", age: 32, gender: "female", phone: "13800138001" },
    { name: "李明", age: 45, gender: "male", phone: "13800138002" },
    { name: "陈静", age: 28, gender: "female", phone: "13800138003" },
    { name: "刘强", age: 56, gender: "male", phone: "13800138004" },
    { name: "赵敏", age: 19, gender: "female", phone: "13800138005" },
    { name: "孙伟", age: 38, gender: "male", phone: "13800138006" },
    { name: "周丽", age: 62, gender: "female", phone: "13800138007" },
    { name: "吴磊", age: 41, gender: "male", phone: "13800138008" },
    { name: "郑晓红", age: 35, gender: "female", phone: "13800138009" },
    { name: "黄建国", age: 50, gender: "male", phone: "13800138010" },
    { name: "林小雨", age: 24, gender: "female", phone: "13800138011" },
  ];

  const createdPatients = await Promise.all(
    patientsData.map((p) =>
      prisma.patient.create({
        data: p,
      })
    )
  );

  // 至少 20 张检验单（关联不同患者，不同状态和类型）
  const sampleTypes = ["血液", "尿液", "分泌物", "粪便"];
  const testItems = ["血常规", "尿常规", "肝功能", "肾功能", "血糖", "血脂", "乙肝五项", "甲状腺功能"];
  const statuses = ["pending", "in_progress", "completed", "abnormal"];
  const doctors = ["张医生", "李医生", "王医生"];

  const reportsData: Array<{
    patientId: number;
    sampleType: string;
    testItem: string;
    status: string;
    resultData: string | null;
    doctorName: string;
  }> = [];

  for (let i = 0; i < 22; i++) {
    const patient = createdPatients[i % createdPatients.length];
    reportsData.push({
      patientId: patient.id,
      sampleType: sampleTypes[i % sampleTypes.length],
      testItem: testItems[i % testItems.length],
      status: statuses[i % statuses.length],
      resultData: i % 3 === 0 ? JSON.stringify({ value: "正常", unit: "-" }) : null,
      doctorName: doctors[i % doctors.length],
    });
  }

  await prisma.testReport.createMany({
    data: reportsData,
  });

  console.log("种子数据填充完成：2 个用户，%d 个患者，22 张检验单。", createdPatients.length);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
