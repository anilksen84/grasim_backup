class IEntityMapper {
    constructor() {
        if (this.map === undefined) {
            throw new Error("Must override .map() method");
        }
    }
}

export default IEntityMapper