import axios, { AxiosResponse } from "axios";
import { Order } from "./app/types/api"; // 🟢 import type an toàn

const API_URL = "http://localhost:8080/api";

// Interface cho tham số
interface PaginationParams {
  page: number;
  perPage: number;
}

interface SortParams {
  field: string;
  order: "ASC" | "DESC";
}

interface GetListParams {
  pagination: PaginationParams;
  sort: SortParams;
  filter?: Record<string, any>;
}

interface GetOneParams {
  id: number | string;
}

interface CreateParams {
  data: any;
}

interface UpdateParams {
  id: number | string;
  data: any;
}

interface DeleteParams {
  id: number | string;
}

interface DeleteManyParams {
  ids: (number | string)[];
}

// ✅ DataProvider chuẩn
export const dataProvider = {
  async getList(resource: string, params: GetListParams) {
    const { page, perPage } = params.pagination;
    const { field, order } = params.sort;
    const pageNumber = page - 1;
    const pageSize = perPage;
    const sortBy = field || "orderId";
    const sortOrder = order.toLowerCase();

    const url = `${API_URL}/admin/${resource}?pageNumber=${pageNumber}&pageSize=${pageSize}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
    const res: AxiosResponse<{ content: Order[]; totalElements: number }> =
      await axios.get(url);

    const data = res.data.content || [];
    const total = res.data.totalElements ?? data.length;

    return { data, total };
  },

  async getOne(resource: string, params: GetOneParams) {
    const res = await axios.get(`${API_URL}/admin/${resource}/${params.id}`);
    return { data: res.data };
  },

  async create(resource: string, params: CreateParams) {
    const res = await axios.post(`${API_URL}/admin/${resource}`, params.data);
    return { data: res.data };
  },

  async update(resource: string, params: UpdateParams) {
    const res = await axios.put(`${API_URL}/admin/${resource}/${params.id}`, params.data);
    return { data: res.data };
  },

  async delete(resource: string, params: DeleteParams) {
    const res = await axios.delete(`${API_URL}/admin/${resource}/${params.id}`);
    return { data: res.data };
  },

  async deleteMany(resource: string, params: DeleteManyParams) {
    const promises = params.ids.map((id) =>
      axios.delete(`${API_URL}/admin/${resource}/${id}`)
    );
    await Promise.all(promises);
    return { data: params.ids };
  },

  async getMany(resource: string, params: { ids: (string | number)[] }) {
    const responses = await Promise.all(
      params.ids.map((id) => axios.get(`${API_URL}/admin/${resource}/${id}`))
    );
    const data = responses.map((r) => r.data);
    return { data };
  },
};
