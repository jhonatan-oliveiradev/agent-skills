import { act, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { CatalogRecencyBadge } from "./catalog-recency-badge";
import { MethodRow } from "./skills/method-row";
import { PackDossier } from "./packs/pack-dossier";

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("release badges in the catalog", () => {
  it("expires on an open page and localizes the label", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-16T11:59:59Z"));
    render(<CatalogRecencyBadge locale="pt-BR" item={{publishedAt:"2027-01-02T12:00:00Z"}} />);
    expect(screen.getByText("Novo")).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByText("Novo")).not.toBeInTheDocument();
  });
  it("renders a new skill and a recently updated pack in the titles", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-02T13:00:00Z"));
    render(<MethodRow index={0} href="/pt-BR/skills/test" labels={{category:"Design", difficulty:"Intermediário", maturity:"Beta", benefit:"Benefício"}} skill={{slug:"test", category:"test", packs:[], maturity:"beta", difficulty:"intermediate", tags:[], displayName:"Método de teste", summary:"Resumo", primaryBenefit:"Benefício", publishedAt:"2027-01-02T12:00:00Z"}} />);
    render(<PackDossier index={0} href="/en/packs/test" labels={{active:"Active",planned:"Planned",methods:"Methods",composition:"Composition",compositionPending:"Pending",explore:"Explore"}} pack={{slug:"test",status:"active",featured:false,color:"amber",version:"1.0.0",name:"Test pack",summary:"Summary",description:"Description",outcomes:[],skills:[],publishedAt:"2026-09-01T00:00:00Z",updatedAt:"2027-01-01"}} />);
    expect(screen.getByRole("heading", {name:/^Método de teste Novo$/})).toBeInTheDocument();
    expect(screen.getByRole("heading", {name:/^Test pack Updated$/})).toBeInTheDocument();
  });
});
