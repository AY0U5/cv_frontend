import {User} from "./user";

export interface SignResult {
  status: string ,
  access_token : string,
  token_type : string ,
  user: User
}
