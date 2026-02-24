"use client";

import { format } from "date-fns";
import { Settings, Bot, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface UserRecord {
  id: number;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

interface SettingsTabsProps {
  isAdmin: boolean;
  users: UserRecord[];
}

const ROLE_MAP: Record<string, { label: string; className: string }> = {
  admin: { label: "管理员", className: "bg-purple-100 text-purple-800 border-purple-200" },
  doctor: { label: "医生", className: "bg-blue-100 text-blue-800 border-blue-200" },
  lab_tech: { label: "检验员", className: "bg-green-100 text-green-800 border-green-200" },
};

function maskApiKey(key: string | undefined): string {
  if (!key) return "未配置";
  if (key.length <= 8) return "****";
  return key.slice(0, 4) + "****" + key.slice(-4);
}

export function SettingsTabs({ isAdmin, users }: SettingsTabsProps) {
  const apiKey = typeof window !== "undefined" ? undefined : undefined;

  return (
    <Tabs defaultValue="general" className="space-y-4">
      <TabsList>
        <TabsTrigger value="general">
          <Settings className="mr-1.5 h-4 w-4" />
          基本设置
        </TabsTrigger>
        <TabsTrigger value="ai">
          <Bot className="mr-1.5 h-4 w-4" />
          AI 助手
        </TabsTrigger>
        {isAdmin && (
          <TabsTrigger value="users">
            <Users className="mr-1.5 h-4 w-4" />
            用户管理
          </TabsTrigger>
        )}
      </TabsList>

      {/* 基本设置 */}
      <TabsContent value="general">
        <Card>
          <CardHeader>
            <CardTitle>基本设置</CardTitle>
            <CardDescription>管理系统的基本配置信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid max-w-md gap-2">
              <label htmlFor="sysName" className="text-sm font-medium">
                系统名称
              </label>
              <Input id="sysName" defaultValue="LIS 后台管理系统" />
              <p className="text-xs text-muted-foreground">
                系统名称将显示在侧边栏和浏览器标题中
              </p>
            </div>

            <div className="grid max-w-md gap-2">
              <label className="text-sm font-medium">主题色</label>
              <div className="flex items-center gap-3">
                {[
                  { color: "bg-blue-600", label: "医疗蓝" },
                  { color: "bg-emerald-600", label: "健康绿" },
                  { color: "bg-violet-600", label: "科技紫" },
                  { color: "bg-slate-800", label: "经典灰" },
                ].map((theme) => (
                  <button
                    key={theme.label}
                    className={`h-8 w-8 rounded-full ${theme.color} ring-2 ring-offset-2 ring-transparent hover:ring-slate-400 transition-all`}
                    title={theme.label}
                    type="button"
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                主题色功能开发中，敬请期待
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* AI 助手 */}
      <TabsContent value="ai">
        <Card>
          <CardHeader>
            <CardTitle>AI 助手配置</CardTitle>
            <CardDescription>查看当前 AI 助手的模型和接口配置</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">模型提供商</p>
                  <p className="text-sm text-muted-foreground">MiniMax</p>
                </div>
                <Badge variant="secondary">OpenAI 兼容</Badge>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">API Base URL</p>
                  <p className="text-sm text-muted-foreground font-mono">
                    https://api.minimax.chat/v1
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">API Key</p>
                  <p className="text-sm text-muted-foreground font-mono">
                    {maskApiKey(apiKey)}
                  </p>
                </div>
                <Badge variant={apiKey ? "default" : "destructive"}>
                  {apiKey ? "已配置" : "未配置"}
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">功能状态</p>
                  <p className="text-sm text-muted-foreground">
                    支持自然语言查询患者、检验单数据，执行 CRUD 操作
                  </p>
                </div>
                <Badge variant="secondary">Function Calling</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* 用户管理 */}
      {isAdmin && (
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>用户管理</CardTitle>
              <CardDescription>查看系统中所有注册用户</CardDescription>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  暂无用户数据
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>姓名</TableHead>
                      <TableHead>邮箱</TableHead>
                      <TableHead>角色</TableHead>
                      <TableHead>创建时间</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => {
                      const role = ROLE_MAP[u.role] ?? { label: u.role, className: "" };
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>
                            <Badge className={role.className}>{role.label}</Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(u.createdAt), "yyyy-MM-dd HH:mm")}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      )}
    </Tabs>
  );
}
