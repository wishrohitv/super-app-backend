class ME extends Error{
    constructor(){
        super("This is a custom error");
        console.log(this)
    }
}

const error = new ME();
console.log(ME.prototype.message);