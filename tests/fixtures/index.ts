export type TestPatientInput = {
  name?: string;
  age?: number;
  gender?: "male" | "female";
  phone?: string;
};

export type TestReportInput = {
  patientId?: number;
  sampleType?: "血液" | "尿液" | "分泌物" | "粪便" | "其他";
  testItem?: string;
  status?: "pending" | "in_progress" | "completed" | "abnormal";
  doctorName?: string;
  resultData?: string | null;
};

export function createTestPatient(input: TestPatientInput = {}) {
  const suffix = Date.now().toString().slice(-6);
  return {
    name: input.name ?? `测试患者${suffix}`,
    age: input.age ?? 30,
    gender: input.gender ?? "male",
    phone: input.phone ?? `138${Math.floor(Math.random() * 1_0000_0000).toString().padStart(8, "0")}`,
  };
}

export function createTestReport(input: TestReportInput = {}) {
  return {
    patientId: input.patientId ?? 1,
    sampleType: input.sampleType ?? "血液",
    testItem: input.testItem ?? "血常规",
    status: input.status ?? "pending",
    doctorName: input.doctorName ?? "测试医生",
    resultData: input.resultData ?? null,
  };
}
