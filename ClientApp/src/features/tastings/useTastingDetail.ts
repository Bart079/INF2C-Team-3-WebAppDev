import { useParams } from "react-router";
import { useAuth } from "../../auth/AuthContext";
import * as tastingsApi from "../../api/Tastings";
import { useFetch } from "../../hooks/useFetch";

export function useTastingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error } = useFetch(
    () => tastingsApi.getById(Number(id)),
    [id],
  );
  const tasting = data?.tasting;
  const beans = data?.beans ?? [];
  const signups = data?.signups ?? [];
  const userSignup = signups.find(
    (signup) =>
      signup.tasting.id === tasting?.id && signup.member.id === user?.id,
  );
  const confirmedSignups = signups.filter(
    (signup) =>
      signup.tasting.id === tasting?.id && signup.status === "confirmed",
  );
  const beanNames = new Map(beans.map((bean) => [bean.id, bean.name]));

  return {
    user,
    loading,
    error,
    tasting,
    userSignup,
    confirmedSignups,
    beanNames,
  };
}
