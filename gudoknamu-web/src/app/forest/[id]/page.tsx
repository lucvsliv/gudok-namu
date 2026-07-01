"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import { MainHeader } from "@/components/main-header";
import { Button } from "@/components/ui/button";
import { TreeEvergreen, Users, Wallet, CheckCircle, WarningCircle, UserCircle } from "@phosphor-icons/react";
import axios from "axios";
import { getApiHeaders } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { useQueryClient } from "@tanstack/react-query";

interface Member {
  userId: number;
  name: string;
  status: string;
}

interface Group {
  id: number;
  ownerId: number;
  ownerName: string;
  serviceName: string;
  totalPrice: number;
  costPerMember: number;
  maxMembers: number;
  currentMembers: number;
  status: string;
  members: Member[];
}

export default function ForestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const groupId = params.id as string;
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
    fetchGroup();
  }, [groupId]);

  const fetchGroup = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const res = await axios.get(`${apiUrl}/api/groups/${groupId}`, { headers: getApiHeaders() });
      setGroup(res.data);
    } catch (e) {
      console.error(e);
      toast.error("그룹 정보를 불러올 수 없습니다.");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      await axios.post(`${apiUrl}/api/groups/${groupId}/apply`, {}, { headers: getApiHeaders() });
      toast.success("참여 신청이 완료되었습니다! (결제 금액이 홀딩됩니다)");
      fetchGroup();
    } catch (e: any) {
      console.error(e);
      const msg = e.response?.data?.message || "신청에 실패했습니다.";
      if (msg.includes("Insufficient balance")) {
        toast.error("나무머니 잔액이 부족합니다. 지갑에서 충전해주세요.");
        router.push("/wallet");
      } else {
        toast.error(msg);
      }
    }
  };

  const handleAccept = async (memberUserId: number) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      await axios.post(`${apiUrl}/api/groups/${groupId}/accept/${memberUserId}`, {}, { headers: getApiHeaders() });
      toast.success("멤버 수락이 완료되어 나무머니가 정산되었습니다!");
      fetchGroup();
    } catch (e: any) {
      console.error(e);
      toast.error("수락 처리에 실패했습니다.");
    }
  };

  const handleDelete = async () => {
    if (!confirm("정말 이 나무를 삭제하시겠습니까?")) return;
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      await axios.delete(`${apiUrl}/api/groups/${groupId}`, { headers: getApiHeaders() });
      toast.success("나무가 성공적으로 삭제되었습니다.");
      router.push("/forest");
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.error || "삭제에 실패했습니다.");
    }
  };

  if (loading || !group || !currentUser) {
    return (
      <div className="flex flex-col min-h-full pb-24">
        <MainHeader
          title="나무 상세"
          showBackButton
          showLogo={false}
          icon={<TreeEvergreen size={24} weight="regular" className="text-primary" />}
          onBack={() => router.back()}
        />
      </div>
    );
  }

  const isOwner = group.ownerId === currentUser.id;
  const myApplication = group.members.find(m => m.userId === currentUser.id);
  const isFull = group.status === "FULL";

  return (
    <div className="flex flex-col min-h-full pb-24">
      <MainHeader
        title="나무 상세"
        showBackButton
        showLogo={false}
        icon={<TreeEvergreen size={24} weight="regular" className="text-primary" />}
        onBack={() => router.back()}
      />

      <main className="flex-1 px-6 pt-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-1"
        >
          <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 leading-tight">
            <span className="text-primary/80">{group.serviceName}</span> 나무의<br />
            상세 정보입니다
          </h2>
        </motion.div>

        {/* Tree Members Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className="flex justify-center items-center gap-4 py-4"
        >
          {Array.from({ length: group.maxMembers }).map((_, i) => (
            <TreeEvergreen
              key={i}
              size={64}
              weight={i < group.currentMembers ? "fill" : "fill"}
              className={i < group.currentMembers ? "text-primary" : "text-zinc-300 dark:text-zinc-700"}
            />
          ))}
        </motion.div>

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 font-bold text-sm">방장 정보</span>
              <div className="flex items-center gap-1.5 font-bold text-lg">
                <UserCircle size={24} weight="fill" className="text-primary" />
                {group.ownerName}님
              </div>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-zinc-100 dark:border-zinc-800/50">
              <span className="text-zinc-500 font-bold text-sm">모집 상태</span>
              <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                {group.status === "RECRUITING" ? "모집중" : "모집완료"}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-zinc-800 border-none rounded-[28px] p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 font-bold text-sm">전체 결제 금액</span>
              <span className="font-bold text-lg">{group.totalPrice.toLocaleString()}원</span>
            </div>
            <div className="h-px bg-zinc-100 dark:bg-zinc-800/50 w-full" />
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 font-bold text-sm flex items-center gap-1.5">
                <Wallet size={16} weight="fill" className="text-zinc-400" /> 1인당 참여 비용
              </span>
              <span className="text-xl font-black text-primary">{group.costPerMember.toLocaleString()}원</span>
            </div>
          </motion.div>

          {isOwner && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-4 pb-20"
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="font-bold text-zinc-500 text-sm">참여 멤버</h3>
              </div>

              {group.members.length === 0 ? (
                <div className="bg-white dark:bg-zinc-800 border-none p-6 rounded-[28px] text-center space-y-4">
                  <p className="text-zinc-400 font-bold text-sm">아직 합류한 멤버가 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {group.members.map(member => (
                    <div key={member.userId} className="bg-white dark:bg-zinc-800 border-none p-4 rounded-[24px] flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <UserCircle size={40} className="text-primary/30" weight="fill" />
                        <div>
                          <div className="font-bold text-sm">{member.name}님</div>
                          <div className="text-[11px] font-bold text-zinc-400">
                            {member.status === "PENDING" ? "참여 대기중 (나무머니 홀딩됨)" : "참여 완료"}
                          </div>
                        </div>
                      </div>
                      {isOwner && member.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => handleAccept(member.userId)}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full h-9 px-4 text-xs font-black"
                        >
                          수락하기
                        </Button>
                      )}
                      {member.status === "ACCEPTED" && (
                        <div className="text-primary flex items-center gap-1 font-black text-xs bg-primary/5 px-3 py-1.5 rounded-full">
                          <CheckCircle weight="fill" size={14} /> 정산 완료
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-5 pb-safe z-50 max-w-md mx-auto pointer-events-none flex flex-col justify-end">
        <div className="pointer-events-auto">
          {isOwner ? (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleDelete}
                className="flex-1 text-red-500 hover:text-red-600 hover:bg-red-50 border-red-100 dark:border-red-900/30 rounded-2xl h-14 font-black bg-white dark:bg-zinc-800 shadow-xl"
              >
                삭제
              </Button>
              <Button
                onClick={() => {}}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl h-14 font-black text-lg shadow-xl"
              >
                모집 완료
              </Button>
            </div>
          ) : (
            myApplication ? (
              <div className="bg-white dark:bg-zinc-800 shadow-xl p-5 rounded-2xl border-none flex items-start gap-3">
                {myApplication.status === "PENDING" ? (
                  <>
                    <WarningCircle size={24} weight="fill" className="text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-primary mb-1">방장의 수락을 기다리는 중입니다.</h4>
                      <p className="text-xs text-primary/70">참여 비용이 안전하게 홀딩되었습니다.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle size={24} weight="fill" className="text-primary shrink-0" />
                    <div>
                      <h4 className="font-bold text-primary mb-1">파티에 합류했습니다!</h4>
                      <p className="text-xs text-primary/70">나무머니 정산이 완료되었습니다.</p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Button
                onClick={handleApply}
                disabled={isFull}
                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black text-lg shadow-xl disabled:opacity-50 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 transition-all active:scale-[0.98]"
              >
                {isFull ? "모집이 완료된 나무입니다" : "나뭇잎으로 참여하기"}
              </Button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
