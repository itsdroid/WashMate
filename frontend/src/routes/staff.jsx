import { useEffect, useState } from "react";
import { useAppData } from "@/components/dashboard/AppData";
import { PageHeader } from "@/components/dashboard/PageHeader";
import {
  approveWorker,
  getPendingWorkers,
  getWorkers,
  rejectWorker,
} from "../services/api.js";

export function StaffPage() {
  const { user } = useAppData();
  const [pendingStaff, setPendingStaff] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadStaff() {
    setLoading(true);
    setError("");
    try {
      const pendingRequests = await getPendingWorkers();
      const savedStaff = await getWorkers();
      setPendingStaff(pendingRequests);
      setStaff(savedStaff);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load staff.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStaff();
  }, []);

  async function reviewRequest(id, decision) {
    setBusyId(id);
    setError("");
    try {
      if (decision === "approve") {
        await approveWorker(id);
      } else {
        await rejectWorker(id);
      }
      await loadStaff();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update request.");
    } finally {
      setBusyId("");
    }
  }

  async function copyInvitationCode() {
    try {
      await navigator.clipboard.writeText(user.invitationCode);
      setCopied(true);
    } catch {
      setError("Could not copy the invitation code.");
    }
  }

  const approvedStaff = staff.filter(
    (member) => member.accountStatus === "approved",
  );
  const rejectedStaff = staff.filter(
    (member) => member.accountStatus === "rejected",
  );

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <PageHeader
        title="Staff"
        description="Review shop join requests and manage staff access."
      />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold">Shop invitation code</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Staff can use this code to request access to your shop.
          </p>
          <p className="mt-3 font-mono text-lg font-bold tracking-wider">
            {user.invitationCode}
          </p>
        </div>
        <button
          type="button"
          onClick={copyInvitationCode}
          className="h-11 rounded-full border border-border px-6 text-sm font-bold transition-colors hover:bg-muted"
        >
          {copied ? "Copied" : "Copy code"}
        </button>
      </section>

      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading staff...</p>
      ) : (
        <>
          <section className="rounded-[2rem] bg-card p-5 sm:p-6">
            <h2 className="text-lg font-bold">
              Pending requests ({pendingStaff.length})
            </h2>
            {pendingStaff.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                There are no pending requests.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {pendingStaff.map((member) => (
                  <li
                    key={member._id}
                    className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="font-bold">{member.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {member.email}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === member._id}
                        onClick={() => reviewRequest(member._id, "approve")}
                        className="h-10 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-60"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === member._id}
                        onClick={() => reviewRequest(member._id, "reject")}
                        className="h-10 rounded-full border border-border px-5 text-sm font-bold disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[2rem] bg-card p-5 sm:p-6">
            <h2 className="text-lg font-bold">
              Approved staff ({approvedStaff.length})
            </h2>
            {approvedStaff.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No approved staff yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {approvedStaff.map((member) => (
                  <li key={member._id} className="py-4 first:pt-0 last:pb-0">
                    <p className="font-bold">{member.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {member.email}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {rejectedStaff.length > 0 ? (
            <section className="rounded-[2rem] bg-card p-5 sm:p-6">
              <h2 className="text-lg font-bold">
                Rejected requests ({rejectedStaff.length})
              </h2>
              <ul className="mt-4 divide-y divide-border">
                {rejectedStaff.map((member) => (
                  <li key={member._id} className="py-4 first:pt-0 last:pb-0">
                    <p className="font-bold">{member.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {member.email}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
