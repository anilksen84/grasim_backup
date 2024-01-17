import { orderEntity } from "../entities/orderEntity.js"
import { IEntityMapper } from "./IEntitymapper.js";

export class OrderEntityMapper extends IEntityMapper {
    constructor(){
        super();
    }
    map(data) {
        return new orderEntity(data);
    }
}